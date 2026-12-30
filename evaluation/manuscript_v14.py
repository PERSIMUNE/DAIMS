"""Reproduce the manuscript's clinic tables and public data analyses.
Run with Python 3.11 from the repository root with DAIMS v1.4.0:
python -m evaluation.manuscript_v14 Kaggle-v2.zip 296.zip FluNet.csv UCI-Wisconsin.zip
Use the original Kaggle v2 ZIP, UCI dataset 296, WHO FluNet CSV and UCI dataset 17.
Use the release FluNet snapshot or a matching Danish projection. A revised series
will fail the checksum. Node.js is needed for the guide transfer test.
Install daims-validation==0.2.0a6, pandas==3.1.2, numpy==2.4.6,
pandera[pandas]==0.36.0 and pydantic==2.14.4. Only aggregate results are printed.
"""
from datetime import date
from pydantic import create_model, FiniteFloat
from pathlib import Path
from typing import Literal
from importlib.metadata import version
from time import perf_counter
import sys, io, zipfile, hashlib, platform
import numpy as np
import pandas as pd
import pandera.pandas as pa
from pydantic import BaseModel, ConfigDict, Field, ValidationError, model_validator
from daims import review_dataset

folder = Path("examples/synthetic-infection")
data, dictionary = [pd.read_csv(folder / f"clinic-{k}.csv", dtype=str,
                                keep_default_na=False) for k in ("data","dictionary")]
assert len(data)==3000 and (data.pulse=="NA").sum()==88
print(platform.platform(),sys.version)
for pkg in ("pandas","numpy","pydantic","pandera","daims-validation"):
    print(pkg,version(pkg))

from daims_review import assessment_counts, results_table
def display(label,df,dd):
    r=review_dataset(df,dd,original_text=True,automatic=True)
    print(label,assessment_counts(r.checklist["Mark if true"]),results_table(r).Result.to_dict())
def report(df,dd):
    # Raw Fail for items 13–15 represents an unscored Flag in v1.4.0.

    return review_dataset(df,dd,original_text=True,automatic=True).checklist["Mark if true"]

altered,dd=data.copy(),dictionary.copy()
altered.loc[0,"age_years"]="91"
dd.loc[2,"Units"]=""
altered.loc[1,"culture_positive"]="yess"
display("Original example",altered,dd)
altered.loc[0,"age_years"]="33"
dd.loc[2,"Units"]="degC"
altered.loc[1,"culture_positive"]="no"
assert altered.equals(data) and dd.equals(dictionary)
control=report(data,dictionary)
print("Comparison baseline",control.to_dict())
missing=altered.index[altered.pulse=="NA"]
altered.loc[missing[::2],"pulse"]="not clinically indicated"
altered.loc[missing[1::2],"pulse"]="patient declined"
dd.loc[dd["Variable Name"]=="pulse","Missing reasons"]="not clinically indicated;patient declined"
display("Corrected example",altered,dd)

class Visit(BaseModel):
    model_config=ConfigDict(extra="forbid")
    case_id: str=Field(min_length=1)
    age_years: int=Field(ge=18,le=90)
    temperature_c: float=Field(ge=36,le=40)
    pulse: float|None=Field(ge=60,le=130)
    culture_positive: Literal["yes","no"]

schema=pa.DataFrameSchema({
    "case_id":pa.Column(str,pa.Check.str_length(min_value=1),unique=True),
    "age_years":pa.Column(int,pa.Check.in_range(18,90),coerce=True),
    "temperature_c":pa.Column(float,pa.Check.in_range(36,40),coerce=True),
    "pulse":pa.Column(float,pa.Check.in_range(60,130),nullable=True,coerce=True),
    "culture_positive":pa.Column(str,pa.Check.isin(["yes","no"]))
},strict=True,ordered=False)

class Visits(BaseModel):
    visits: list[Visit]

    @model_validator(mode="after")
    def distinct_ids(self):
        if len({v.case_id for v in self.visits}) != len(self.visits):
            raise ValueError("Repeated case_id")
        return self

def batch(df):
    try:
        Visits(visits=df.replace({"pulse":{"NA":None}}).to_dict("records"))
        return "accepted"
    except ValidationError:
        return "rejected"

def records(df):
    try:
        for record in df.replace({"pulse":{"NA":None}}).to_dict("records"):
            Visit.model_validate(record)
        return 'accepted'
    except ValidationError:
        return 'rejected'

def frame(df):
    try:
        schema.validate(df.replace({"pulse":{"NA":np.nan}}))
        return 'accepted'
    except (pa.errors.SchemaError,pa.errors.SchemaErrors):
        return 'rejected'

def daims(df):
    result=report(df,dictionary)
    return {i:v for i,v in result.items() if i not in (13,14,15) and v!=control[i]}

for name in ["control","extra","age","label","empty ID","nonnumeric","duplicate ID","ID last","outcome first","mixed markers"]:
    x=data.copy()
    if name=="extra": x["extra"]="x"
    if name=="age": x.loc[0,"age_years"]="91"
    if name=="label": x.loc[1,"culture_positive"]="yess"
    if name=="empty ID": x.loc[0,"case_id"]=""
    if name=="nonnumeric": x.loc[0,"temperature_c"]="."
    if name=="duplicate ID": x.loc[1,"case_id"]=x.loc[0,"case_id"]
    if name=="ID last": x["case_id"]=x.pop("case_id")
    if name=="outcome first": x.insert(0,"culture_positive",x.pop("culture_positive"))
    if name=="mixed markers": x.loc[0,"pulse"]="-"
    print(name,records(x),frame(x),daims(x),"Pydantic batch",batch(x))

methods=[records,frame,daims]
times={fn.__name__:[] for fn in methods}
for i in range(-3,30):
    k=i%3
    for fn in methods[k:]+methods[:k]:
        start=perf_counter()
        fn(data)
        elapsed=1000*(perf_counter()-start)
        if i>=0:times[fn.__name__].append(elapsed)
for name,values in times.items():
    print(name,'ms Q1, median, Q3', np.quantile(values,[.25,.5,.75]))

if len(sys.argv)>1:
    raw=zipfile.ZipFile(sys.argv[1]).read('data.csv')
    assert hashlib.sha256(raw).hexdigest()=="1425d9affa78ba8e53afc81d0ef8a19069ee10c4b21fe89b3cf514071b12ee33"
    df=pd.read_csv(io.BytesIO(raw))
    features=df.iloc[:,2:-1]
    assert features.shape==(569,30) and features.count().sum()==17070
    q1,q3=features.quantile(.25),features.quantile(.75)
    for k in (1.5,3,4):
        flags=(features<q1-k*(q3-q1))|(features>q3+k*(q3-q1))
        print(k,'cells, records, features',flags.sum().sum(),flags.any(axis=1).sum(),flags.any().sum())
    corr=np.abs(features.corr().to_numpy()[np.triu_indices(30,1)])
    print('Pair counts',[(corr>cut).sum().item() for cut in (.95,.99,.999)])

from evaluation.probes import control as make_control, change
baseline=report(*make_control())
print("Probe baseline",baseline.to_dict())
for i in range(1,25):
    d,m=make_control()
    change(i,d,m)
    assert baseline[i]!="Fail" and report(d,m)[i]=="Fail", i
print("All 24 targeted checks flagged the change.")

def validate_example(i, d, m):
    """Return whether each configured validator accepts the input.

    Each trial isolates one task, using the clinic field names and types.
    A rule for a single example is not an implementation of a full DAIMS item.
    """
    schema = {k: (str, ...) for k in m["Variable Name"]}
    cols = {k: pa.Column(str) for k in schema}
    rules = []
    constraints = {
        3: ("case_id", r"^[^�]+$"),
        8: ("pulse", r"^(NA|[0-9.]+)$"),
        17: ("temperature_c", r"^[0-9]+([.][0-9]+)?$"),
        18: ("case_id", r"^[a-zA-Z0-9_-]+$"),
    }
    if i in constraints:
        k, p = constraints[i]
        schema[k] = (str, Field(pattern=p))
        cols[k] = pa.Column(str, pa.Check.str_matches(p))
    if i == 7:
        schema["pulse"] = (float, ...)
        cols["pulse"] = pa.Column(float, coerce=True)
    if i in (10, 23):
        d = m.copy()
        if i == 23:
            d = d[d.Role == "feature"]
        k = "Units" if i == 10 else "Available at prediction"
        d = d[[k]].rename(columns={k: "field"})
        schema = (
            {"field": (str, Field(min_length=1))}
            if i == 10
            else {"field": (Literal["yes"], ...)}
        )
        cols = {
            "field": pa.Column(
                str,
                pa.Check.str_length(min_value=1) if i == 10 else pa.Check.isin(["yes"]),
            )
        }
    if i == 11:
        schema["age_years"] = (int, Field(ge=18, le=90))
        cols["age_years"] = pa.Column(int, pa.Check.in_range(18, 90), coerce=True)
    if i in (12, 19, 20):
        k = "culture_positive"
        levels = (
            m.loc[
                m["Variable Name"] == k,
                "Approved codes" if i == 19 else "Categories or range",
            ]
            .iloc[0]
            .split(";")
        )
        schema[k] = (Literal[tuple(levels)], ...)
        cols[k] = pa.Column(str, pa.Check.isin(levels))
    if i == 16:
        schema["collected"] = (date, ...)
        cols["collected"] = pa.Column(pa.DateTime, coerce=True)
    if i == 21:
        schema["pulse"] = (FiniteFloat, ...)
        cols["pulse"] = pa.Column(
            float, pa.Check(lambda x: np.isfinite(x)), coerce=True
        )
    if i == 22:
        schema["pulse"] = (str, Field(min_length=1))
        cols["pulse"] = pa.Column(str, pa.Check.str_length(min_value=1))

    def valid(t):
        if i == 24:
            return not t.case_id.str.contains(r"[^@\s]+@[^@\s]+\.[^@\s]+").any()
        if i == 2:
            return t.case_id.is_unique
        if i == 4:
            return not t.duplicated().any()
        if i in (5, 6):
            return not t.pulse.equals(t.case_id if i == 5 else t.culture_positive)
        if i == 9:
            return (t.drop(columns="case_id") != "").any(axis=1).all()
        if i == 13:
            return t.culture_positive.value_counts(normalize=True).min() >= 0.05
        if i == 14:
            return abs(t.pulse.astype(float).corr(t.age_years.astype(float))) <= 0.999
        if i == 15:
            s = t.pulse.astype(float)
            a, b = s.quantile([0.25, 0.75])
            return s.between(a - 3 * (b - a), b + 3 * (b - a)).all()
        return True

    if i == 2:
        cols["case_id"] = pa.Column(str, unique=True)
    if i in (5, 6, 9, 13, 14, 15, 24):
        rules = [pa.Check(valid)]
    Model = create_model("Model", __config__=ConfigDict(extra="forbid"), **schema)

    class Batch(BaseModel):
        records: list[Model]

        @model_validator(mode="after")
        def check(self):
            if i in (2, 4, 5, 6, 9, 13, 14, 15, 24) and not valid(
                pd.DataFrame([x.model_dump() for x in self.records])
            ):
                raise ValueError("failed")
            return self

    p = q = True
    try:
        Batch(records=d.to_dict("records"))
    except ValidationError:
        p = False
    try:
        pa.DataFrameSchema(
            cols, strict=True, checks=rules, unique=list(cols) if i == 4 else None
        ).validate(d)
    except (pa.errors.SchemaError, pa.errors.SchemaErrors) as e:
        if "CHECK_ERROR" in str(e) or "Error while executing" in str(e):
            raise
        q = False
    return p, q


def compare_examples():
    print("Item, Pydantic control/modified, Pandera control/modified (True = accepted)")
    for i in range(1, 25):
        d, m = make_control()
        baseline = validate_example(i, d, m)
        change(i, d, m)
        changed = validate_example(i, d, m)
        print(i, baseline[0], changed[0], baseline[1], changed[1])
        assert baseline == (True, True) and changed == (False, False), i


compare_examples()

if len(sys.argv)>1:
    from evaluation import kaggle_wisconsin as wisconsin
    from tempfile import TemporaryDirectory
    # Use the release input construction, but score in automatic mode.
    import subprocess
    from daims_formats import parse_column
    from daims_review import export_review
    from daims_profile import profile
    from daims_guide import CODES
    from daims_screening import available
    import json
    def diagnostic(archive, target):

        target.mkdir(parents=True, exist_ok=False)
        with zipfile.ZipFile(archive) as z:
            raw = z.read("data.csv")
        digest = hashlib.sha256(raw).hexdigest()
        assert digest == "1425d9affa78ba8e53afc81d0ef8a19069ee10c4b21fe89b3cf514071b12ee33"
        data = pd.read_csv(io.BytesIO(raw), dtype=str, keep_default_na=False)
        assert (
            data.shape == (569, 33)
            and data.columns[-1] == "Unnamed: 32"
            and data.iloc[:, -1].eq("").all()
        )
        assert data.diagnosis.value_counts().to_dict() == {"B": 357, "M": 212}
        assert data.id.nunique() == 569
        # Analyst-created dictionary. Leave units and predictor timing unspecified.
        dd = pd.DataFrame(
            {
                "Variable Name": list(data.columns[:-1]),
                "Role": ["identifier", "outcome"] + ["feature"] * 30,
                "Variable Type": ["categorical"] * 2 + ["continuous"] * 30,
                "Approved codes": ["", "B;M"] + [""] * 30,
            }
        )
        dd.to_csv(target / "dictionary.csv", index=False)
        results = {"file_sha256": digest, "enhanced": available()}
        inferred = []
        for field in data.columns[2:-1]:
            auto, invalid, _, label = parse_column(data[field], {})
            explicit = parse_column(data[field], {"decimal separator": "point"})[0]
            assert invalid == 0 and auto.equals(explicit) and auto.notna().all()
            if "inferred" in label:
                inferred.append(field)
        results["contextual_columns"] = inferred
        results["verified_measurements"] = len(data) * len(data.columns[2:-1])
        for label, frame in [("original", data), ("trimmed", data.iloc[:, :-1])]:
            report = review_dataset(frame, dd, original_text=True,automatic=True)
            print(label,assessment_counts(report.checklist["Mark if true"]),results_table(report).Result.to_dict())
            summary = profile(frame, dd)
            marks = report.checklist["Mark if true"]
            codes = "".join(CODES[x] for x in marks)
            path = target / (label + ".xlsx")
            with pd.ExcelWriter(path, engine="xlsxwriter") as writer:
                export_review(writer, report, profile=summary)
            record = {
                "shape": list(frame.shape),
                "checks": codes,
                "counts": marks.value_counts().to_dict(),
            }
            reader = Path("evaluation/transfer.cjs")
            if reader.exists():
                result = subprocess.check_output(
                    ["node", str(reader), str(path), "wisconsin"],
                    text=True,
                    input=json.dumps({"profile": summary, "code": codes}),
                )
                record["guide"] = json.loads(result)
            results[label] = record
        print(json.dumps(results, indent=2))
        (target / "results.json").write_text(json.dumps(results, indent=2) + "\n")


    with TemporaryDirectory() as temp:
        diagnostic(Path(sys.argv[1]), Path(temp)/"reports")

def public_checks(archive, surveillance):
    from evaluation.extension import flu
    from evaluation.public_reports import FLUNET_PROJECTION_SHA256
    with zipfile.ZipFile(archive) as z:
        raw = z.read('diabetic_data.csv')
        mapping = z.read('IDS_mapping.csv').decode('latin1')
    assert hashlib.sha256(raw).hexdigest() == "0689e7ec031237dc63031b938805c48377748761a3b26acab621567afa24df97"
    visits = pd.read_csv(io.BytesIO(raw),dtype=str,keep_default_na=False)
    assert visits.shape == (101766,50)
    assert visits.encounter_id.is_unique
    print("Patients with multiple encounters",(visits.patient_nbr.value_counts()>1).sum())
    print("Constant fields",visits.columns[visits.nunique()==1].tolist())
    print("Patients",visits.patient_nbr.nunique(),"encounters",visits.encounter_id.nunique())
    print("Question marks", (visits=='?').sum().loc[lambda s:s>0].to_dict())
    print("Literal None", (visits=='None').sum().loc[lambda s:s>0].to_dict())
    lists = dict(age=';'.join(f'[{i}-{i+10})' for i in range(0,100,10)),
                 gender='Female;Male;Unknown/Invalid', readmitted='NO;<30;>30',
                 change='No;Ch', diabetesMed='Yes;No', race='Caucasian;AfricanAmerican;Asian;Hispanic;Other',
                 A1Cresult='Norm;>7;>8',max_glu_serum='Norm;>200;>300')
    for key in ['admission_type_id','discharge_disposition_id','admission_source_id']:
        codes=[]
        for line in mapping.split(key+',')[1].splitlines()[1:]:
            code=line.split(',')[0].strip()
            if not code.isdigit(): break
            codes.append(code)
        lists[key]=';'.join(codes)
    lists.update({k:'No;Steady;Up;Down' for k in visits.loc[:,'metformin':'metformin-pioglitazone']})
    units={'age':'years','weight':'kg','time_in_hospital':'days','num_lab_procedures':'tests',
           'num_procedures':'procedures','num_medications':'medications','number_outpatient':'visits',
           'number_emergency':'visits','number_inpatient':'visits','number_diagnoses':'diagnoses'}
    fields=[]
    for k in visits:
        role='identifier' if k in ['patient_nbr','encounter_id'] else 'outcome' if k=='readmitted' else 'feature'
        num=k in units and k not in ('age','weight')
        fields.append([k,role,'continuous' if num else 'categorical',units.get(k,'unitless'),
                       '1;14' if k=='time_in_hospital' else lists.get(k,''),lists.get(k,''),
                       'yes' if k=='encounter_id' else ''])
    dd=pd.DataFrame(fields,columns=['Variable Name','Role','Variable Type','Units','Categories or range','Approved codes','Row key'])
    series,meta=flu(surveillance)
    assert hashlib.sha256(series.to_csv(index=False,lineterminator='\n').encode()).hexdigest()==FLUNET_PROJECTION_SHA256
    print(series.shape,series.ORIGIN_SOURCE.unique(),series.INF_ALL.eq('').sum())
    x=series.INF_ALL.astype(int)
    q1,q3=x.quantile([.25,.75])
    print("Upper fence and count above it",q3+3*(q3-q1),sum(x>q3+3*(q3-q1)))
    display('Denmark',series,meta)
    display('Hospital as supplied',visits,dd)
    display('Hospital with ? mapped to blank',visits.replace('?',''),dd)

if len(sys.argv)>3:
    public_checks(sys.argv[2],sys.argv[3])
    from evaluation.public_reports import main as verify_guide
    from tempfile import TemporaryDirectory
    with TemporaryDirectory() as output:
        verify_guide(sys.argv[2],sys.argv[3],output)

if len(sys.argv)>4:
    import csv
    with zipfile.ZipFile(sys.argv[4]) as z:
        original=list(csv.reader(io.StringIO(z.read('wdbc.data').decode())))
    with zipfile.ZipFile(sys.argv[1]) as z:
        header,*rows=csv.reader(io.StringIO(z.read('data.csv').decode()))
    assert header[-1]=='' and len(header)==33 and len(original)==len(rows)==569
    assert all(len(a)==len(b)==32 and a[:2]==b[:2] and
               list(map(float,a[2:]))==list(map(float,b[2:])) for a,b in zip(original,rows))
    print("All 17,070 measurements agree. Only the Kaggle header has an extra field.")

# Paired checks on public data and an independently specified seasonal process.
import re
def assess(d,m):
    r=review_dataset(d,m,automatic=True,original_text=True).checklist
    assert len(r)==24 and set(r['Mark if true'])<={'Pass','Fail','Not applicable'}
    return r
def row(r,i,case,n,seed,rate,truth,group):
    v=r.loc[i]
    return dict(item=i,case=case,n=n,seed=seed,percent=rate,truth=truth,group=group,result=v['Mark if true'],
        detail=str(v['Notification'])[:220],flags=','.join(str(k) for k in r.index[r['Mark if true']=='Fail']))

# Matched public-data checks. The Pydantic batch validator covers uniqueness.
def public_validators(columns, key, num, cat, levels, source):
    definitions = {col: (str, ...) for col in columns}
    fields = {col: pa.Column(str) for col in columns}
    definitions[num] = (FiniteFloat, Field(ge=1, le=14) if source=="hospital" else ...)
    rules = [pa.Check(lambda s: np.isfinite(s))]
    if source=="hospital":
        rules.append(pa.Check.in_range(1,14))
    fields[num] = pa.Column(float, rules, coerce=True)
    if source=="flu":
        definitions[key] = (date, ...)
        fields[key] = pa.Column(pa.DateTime, coerce=True, unique=True)
    else:
        fields[key] = pa.Column(str, unique=True)
        definitions[cat] = (Literal[tuple(levels)], ...)
        fields[cat] = pa.Column(str, pa.Check.isin(levels))
    Row = create_model("Row", __config__=ConfigDict(extra="forbid"), **definitions)
    class Batch(BaseModel):
        records: list[Row]

        @model_validator(mode="after")
        def distinct(self):
            if len({getattr(row,key) for row in self.records}) != len(self.records):
                raise ValueError("Repeated key")
            return self

    table = pa.DataFrameSchema(fields, strict=True)
    def validate(df):
        try:
            Batch(records=df.to_dict("records"))
            p = "Pass"
        except ValidationError:
            p = "Fail"
        try:
            table.validate(df)
            q = "Pass"
        except (pa.errors.SchemaError,pa.errors.SchemaErrors):
            q = "Fail"
        return p,q
    return validate

def paired(sources):
    """Reuse blocks across items, never across repetitions of the same item.
    Compare only the target rule. Retain every outcome, including N/A.
    Items 13–15 are advisory. Item 24 lacks verified privacy controls.
    Test only declared constraints. Wisconsin has no documented radius unit.
    Items 18, 22 and 23 use experimental metadata in the paired controls.
    """
    shared=[]
    rng=np.random.default_rng(20261229)
    rows=[]
    for name,d,dd,num,cat in sources:
        assert d.iloc[:,0 if name!='flu' else 1].is_unique
        assert d[num].astype(float).map(np.isfinite).all()
        def screen(t,m):
            return review_dataset(t,m,automatic=True,original_text=True).checklist['Mark if true']
        for block,ix in enumerate(np.array_split(rng.permutation(len(d))[:10000],10)):
            x=d.iloc[ix].reset_index(drop=True)
            j=int(rng.integers(1,len(x)))
            assert len(set(ix))==len(ix)
            base=screen(x,dd)
            for i in range(1,24):
                if i in (13,14,15):continue
                if i==11 and name!='hospital' or i==16 and name!='flu' or i==17 and name!='wisconsin':continue
                if i in (5,12,19) and name=='flu' or i in (10,20) and name=='wisconsin':continue
                t,m=x.copy(),dd.copy()
                before=base[i]
                key=t.columns[0]
                out=t.columns[-1]
                ni=m.index[m['Variable Name']==num][0]
                if i in (1,2,7,11,12,16,21):
                    original=x.drop(columns='num_medications') if i==11 else x
                    levels=dd.loc[dd['Variable Name']==cat,'Categories or range'].iloc[0].split(';')
                    validate=public_validators(original.columns,'ISO_WEEKSTARTDATE' if name=='flu' else key,num,cat,levels,name)
                if i==1:t['undeclared']='1'
                if i==2:
                    field='ISO_WEEKSTARTDATE' if name=='flu' else key
                    t.at[j,field]=t.at[0,field]
                if i==3:t.at[j,key]+='\ufffd'
                if i==4:t.loc[j]=t.loc[0]
                if i==5:t[num]=t[key]
                if i==6:t[t.columns[1]]=t[out]
                if i==7:t.at[j,num]='unreadable'
                if i==8:t.at[j,num]='NA';t.at[0,num]='-'
                if i==9:t.loc[j,t.columns[1:]]=''
                if i==10:m.at[ni,'Units']=''
                if i==11:
                    t=t.drop(columns='num_medications')
                    m=m[m['Variable Name']!='num_medications'].reset_index(drop=True)
                    before=screen(t,m)[i]
                    t.at[j,num]='15'
                if i==12:t.at[j,cat]='INVALID'
                if i==16:t.at[j,'ISO_WEEKSTARTDATE']='2023-02-29'
                if i==17:
                    j17=next(a for a in range(len(t)) if '.' in t.at[a,num])
                    t.at[j17,num]=t.at[j17,num].replace('.',',')
                if i==18:
                    m['Expected scripts']=''
                    m.loc[m['Variable Name']==cat,'Expected scripts']='Latin'
                    before=screen(t,m)[i]
                    t.at[j,cat]='δ'
                if i==19:t.at[j,cat]='X'
                if i==20:t.at[j,num]+=' kg'
                if i==21:t.at[j,num]='1e999'
                if i==22:
                    m['Missing reasons']=''
                    m.at[ni,'Missing reasons']='not measured'
                    t.at[j,num]='not measured'
                    before=screen(t,m)[i]
                    t.at[j,num]=''
                if i==23:
                    m['Available at prediction']=['yes' if v=='feature' else '' for v in m.Role]
                    before=screen(t,m)[i]
                    m.loc[m['Role']=='feature','Available at prediction']='no'
                after=screen(t,m)[i]
                rows.append([name,block,i,before,after])
                if i in (1,2,7,11,12,16,21):
                    for label,frame0,status in [('control',original,before),('changed',t,after)]:
                        shared.append([name,block,i,label,status,*validate(frame0)])
    comparison=pd.DataFrame(shared,columns=['source','block','item','case','DAIMS','Pydantic','Pandera'])
    assert not comparison.duplicated(['source','block','item','case']).any()
    assert len(comparison)==320
    print('Matched comparisons')
    print(comparison.groupby(['source','case','DAIMS','Pydantic','Pandera']).size().to_string())
    print(comparison.groupby(['item','case','DAIMS','Pydantic','Pandera']).size().to_string())

    res=pd.DataFrame(rows,columns=['source','block','item','original','changed'])
    print(res.groupby(['source','item','original','changed']).size().to_string())
    assert len(res)==490 and res.item.nunique()==20
    print('Modified and control counts by rule')
    print(pd.crosstab(res.item,res.changed),pd.crosstab(res.item,res.original))
    return res

if len(sys.argv)>3:
    from evaluation.extension import diabetes,flu
    import hashlib,zipfile
    z,p,q=sys.argv[1:4]
    u,m=diabetes(p,None,ident='encounter_id')
    assert u.encounter_id.is_unique and u.time_in_hospital.astype(int).between(1,14).all()
    f,h=flu(q)
    assert pd.to_datetime(f.ISO_WEEKSTARTDATE,format='%Y-%m-%d').notna().all()
    w=pd.read_csv(zipfile.ZipFile(z).open('data.csv'),dtype=str,keep_default_na=False)
    assert set(w.diagnosis)=={'B','M'}
    print(w.shape,w.isin(['']).all().sum())
    w=w[['id','radius_mean','diagnosis']]
    k=pd.DataFrame({'Variable Name':w.columns,'Role':['identifier','feature','outcome'],'Variable Type':['categorical','continuous','categorical'],'Units':['unitless','','unitless'],'Categories or range':['','','B;M'],'Approved codes':['','','B;M']})
    a=f.INF_ALL.astype(int)
    lo,hi=a.quantile([.25,.75]);t=hi+3*(hi-lo)
    print(t,(a>t).sum(),pd.to_datetime(f.ISO_WEEKSTARTDATE[a>t]).dt.month.isin([12,1,2,3]).sum(),assess(f,h).at[15,'Notification'])
    pairs=paired([('hospital',u,m,'time_in_hospital','readmitted'),('flu',f,h,'INF_ALL','ORIGIN_SOURCE'),('wisconsin',w,k,'radius_mean','diagnosis')])

def run(seed):
    out=[]
    g=np.random.default_rng(seed)
    for case in ['flat','seasonal','skew','sparse']:
        n=364
        a=g.poisson(60,n)
        if case=='seasonal': a[np.arange(n)%52<6]+=400
        if case=='skew':a=np.round(g.lognormal(4,1,n)).astype(int)
        if case=='sparse':a[:300]=0
        j=int(g.integers(n))
        for planted in (0,1):
            b=a.copy()
            if planted:b[j]=1000000
            x=pd.DataFrame({'weekly_count':b.astype(str)})
            y=pd.DataFrame([{'Variable Name':'weekly_count','Variable Type':'continuous','Role':'outcome','Units':'counts'}])
            r=assess(x,y);v=row(r,15,case,n,seed,None,planted,'stress')
            q1,q3=np.percentile(b,[25,75]);margin=3*(q3-q1)
            mask=((b<q1-margin)|(b>q3+margin))&(margin>0)
            hits=int(mask.sum());tp=int(planted and mask[j])
            if case=="seasonal" and not planted: assert np.array_equal(mask,np.arange(n)%52<6)
            match=re.search(r'(\d+)/364 ',v['detail'])
            assert (int(match[1]) if match else 0)==hits and (v['result']=='Fail')==bool(hits),v
            v.update(tp=tp,fp=hits-tp,fn=planted-tp,tn=n-planted-hits+tp,eligible=int(margin>0),edit=j+1 if planted else '')
            out.append(v)
    return out
stress=pd.DataFrame([r for seed in range(800,830) for r in run(seed)])
print(stress[stress.eligible==1].groupby(['case','truth'])[['tp','fp','fn','tn']].sum())
def moderate(seed):
    g=np.random.default_rng(seed)
    n=364
    a=g.poisson(60,n);j=int(g.integers(n))
    out=[]
    for case in ['stable','seasonal']:
        if case=='seasonal':a[np.arange(n)%52<6]+=400
        for delta in [10,30,100]:
            b=a.copy();b[j]+=delta
            x=pd.DataFrame({'weekly_count':b.astype(str)})
            y=pd.DataFrame([{'Variable Name':'weekly_count','Variable Type':'continuous','Role':'outcome','Units':'counts'}])
            v=row(assess(x,y),15,case,n,seed,None,1,'moderate')
            lo,hi=np.percentile(b,[25,75]);margin=3*(hi-lo)
            mask=(b<lo-margin)|(b>hi+margin)
            hit=int(mask[j]);s=int(mask.sum())
            match=re.search(r'(\d+)/364 ',v['detail'])
            assert (int(match[1]) if match else 0)==s and (v['result']=='Fail')==bool(s)
            v.update(delta=delta,edit=j+1,tp=hit,fp=s-hit,fn=1-hit,tn=n-1-s+hit)
            out.append(v)
    return out
deltas=pd.DataFrame([r for seed in range(1800,1830) for r in moderate(seed)])
print(deltas.groupby(['case','delta'])[['tp','fp','fn','tn']].sum())
