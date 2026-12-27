"""Reproduce the manuscript's clinic tables and Wisconsin sensitivity analysis.
Run with Python 3.11 from the root of the DAIMS repository at commit b849155:
python -m evaluation.manuscript [path/to/Kaggle-version-2.zip]
Install daims-validation==0.2.0a4, pandas==3.1.2, numpy==2.4.6,
pandera[pandas]==0.36.0 and pydantic==2.14.4. Only aggregate results are printed.
"""
from pathlib import Path
from typing import Literal
from importlib.metadata import version
from time import perf_counter
import sys, io, zipfile, hashlib, platform
import numpy as np
import pandas as pd
import pandera.pandas as pa
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from daims import review_dataset

folder = Path("examples/synthetic-infection")
data, dictionary = [pd.read_csv(folder / f"clinic-{k}.csv", dtype=str,
                                keep_default_na=False) for k in ("data","dictionary")]
assert len(data)==3000 and (data.pulse=="NA").sum()==88
print(platform.platform(),sys.version)
for pkg in ("pandas","numpy","pydantic","pandera","daims-validation"):
    print(pkg,version(pkg))

def report(df,dd):
    return review_dataset(df,dd,original_text=True).checklist["Mark if true"]

altered,dd=data.copy(),dictionary.copy()
altered.loc[0,"age_years"]="91"
dd.loc[2,"Units"]=""
altered.loc[1,"culture_positive"]="yess"
print("Altered", report(altered,dd).to_dict())
altered.loc[0,"age_years"]="33"
dd.loc[2,"Units"]="degC"
altered.loc[1,"culture_positive"]="no"
assert altered.equals(data) and dd.equals(dictionary)
control=report(data,dictionary)
print("Restored",control.to_dict())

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
    return {i:v or "pending" for i,v in result.items() if v!=control[i]}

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
    print(name,records(x),frame(x),daims(x))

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
