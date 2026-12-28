# -*- coding: utf-8 -*-
"""
Written by Anne Svane Frahm, annesfrahm@gmail.com, CHIP Persimune, 2025.
"""

from dataclasses import dataclass, field
import string

import numpy as np
import pandas as pd


NA_VALUES = ['#N/A', '#N/A N/A', '#NA', '-1.#IND', '-1.#QNAN', '-NaN', '-nan', '1.#IND', '1.#QNAN', '<NA>', 'N/A', 'NA', 'NULL', 'NaN', 'None', 'n/a', 'nan', 'null', 'na', '-']
_NORMALIZED_NA_VALUES = frozenset(value.lower() for value in NA_VALUES)
# Alternative role names that are accepted and mapped to a standard role.
ROLE_ALIASES = {"predictor": "feature"}
_MANUAL_CHECKS = {
    16: 'Date and time are formatted as described in the data dictionary (for example 05-11-2022 12:23 DD-MM-YYYY CET)',
    17: 'Numerical entries have “.” as decimal separator (i.e. 1.2 not 1,2)',
    18: 'Non-English entries are translated to English. Non-Latin scripts are transformed to Latin scripts',
    19: 'The terms used in the dataset follow international standards',
    20: 'All entries for each variable follow the same standard (e.g. older entries may have different standards or definitions)',
    21: 'Erroneous data are corrected or removed (e.g., a BMI value of 2000)',
    22: 'Informative missingness is properly encoded (e.g. “not tested” when it was deemed unnecessary to test',
    23: 'Variable irrelevant for study are removed  (i.e. non-generalizable variables that could not relate to the outcome, e.g., billing ID or personal contact information)',
    24: 'No sensitive data including name, address, or identity number of the participants (patients) are included ',
}


@dataclass
class ValidationReport:
    """DAIMS checklist and informational notes keyed by check number."""

    checklist: pd.DataFrame
    notes: dict[int, str]
    screens: pd.DataFrame | None = None
    decisions: dict[int, str] = field(default_factory=dict)


def _normalize_data_value(value):
    if pd.isna(value):
        return np.nan
    if isinstance(value, str):
        text = value.strip().lower()
        return np.nan if text in _NORMALIZED_NA_VALUES else text
    return str(value)


def _duplicate_column(data, linked=None):
    """Find identical normalized columns without transposing a tall dataset."""
    if data.empty:
        return None
    seen = {}
    for name in data:
        values = data[name]
        key = hash(pd.util.hash_pandas_object(values, index=False).to_numpy().tobytes())
        candidates = seen.setdefault(key, [])
        if any(values.equals(data[other]) and not (
            linked and linked.get(name, name) == linked.get(other, other)
        ) for other in candidates):
            return name
        candidates.append(name)
    return None


def validate_dataset(data: pd.DataFrame, dictionary: pd.DataFrame) -> ValidationReport:
    """Run the legacy 15-check API. Use review_dataset for the current 24-item checklist.

    Keep original text formatting on import with dtype=str when possible.
    Inputs are copied. Manual checks are returned with the status Unknown.
    Raises ValueError for duplicate columns or an invalid data dictionary.
    """
    if not len(data.index):
        raise ValueError("The dataset must contain at least one observation.")
    if not len(data.columns):
        raise ValueError("The dataset must contain at least one column.")

    data = data.map(_normalize_data_value)
    data = data.rename(columns=lambda value: str(value).strip().lower())
    dd = dictionary.rename(columns=lambda value: str(value).strip().lower())
    dd = dd.map(lambda value: value.strip().lower() if isinstance(value, str) else value)

    if data.columns.has_duplicates or dd.columns.has_duplicates:
        raise ValueError("Column names must be unique after normalization.")

    required = ("variable name", "role", "variable type")
    missing = [column for column in required if column not in dd.columns]
    if missing:
        raise ValueError(f"Missing data dictionary columns: {', '.join(missing)}.")

    if dd["variable name"].isna().any() or dd["variable name"].eq("").any():
        raise ValueError("Every data dictionary row must have a variable name.")
    if dd["variable name"].duplicated().any():
        raise ValueError("Variable names must be unique in the data dictionary.")

    dd["role"] = dd["role"].replace(ROLE_ALIASES)
    allowed = {
        "role": ("outcome", "feature", "identifier", "other"),
        "variable type": ("continuous", "categorical", "date and time"),
    }
    for column, options in allowed.items():
        bad_values = dd.loc[~dd[column].isin(options), column]
        if not bad_values.empty:
            message = f"Invalid {column}: {bad_values.iloc[0]!r}. Use {', '.join(options)}."
            if column == "role":
                message += " 'predictor' is also accepted as 'feature'."
            raise ValueError(message)

    sheet_out = pd.DataFrame(columns=["Mark if true", "Automatically checked", "Item", "Notification"])
    sheet_out.index.name = "#"
    notes = {}

    #remove variables with role "other"
    others = dd[dd.role == "other"]["variable name"]
    data_full = data.copy()
    for i in others:
        if i in data.columns:
            data = data.drop(i, axis = 1)

    if not len(data.columns):
        raise ValueError("All dataset columns have the role 'other'. Include at least one identifier, feature or outcome.")

    #get list of categorical variables
    cat_rows =  dd[dd["variable type"] == "categorical"]
    cat_cols = cat_rows["variable name"]

    #find column lable as ID
    id_row =  dd[dd.role == "identifier"]
    id_col = id_row["variable name"]

     #remove ID(s) from list
    if len(id_col) > 0 :
        cat_cols = cat_cols[~cat_cols.isin(id_col)]

    #remove columns not in data (and features with Role "other") from list
    cat_cols = cat_cols[cat_cols.isin(data.columns)]

    #find continuous variables
    cont_n = dd["variable name"][dd["variable type"]== "continuous"]
    cont_n = cont_n[cont_n.isin(data.columns)]
    conts = data[cont_n]

    #check if range column is in dd
    if "categories or range" in dd.columns:
        flag_range = 1
    else:
        flag_range = 0

    #convert variables marked as continous to float
    data_float = conts.apply(pd.to_numeric, errors ="coerce")
    data_float_comb = data_float.copy()

    cat_data = data[cat_cols]
    for i in cat_cols:
        data_float_comb[i] = pd.factorize(data[i])[0]
        data_float_comb[i] = data_float_comb[i].replace(-1, np.nan)

    missing_values = data.isna() | data.isin(["", "missing"])

    #region 1 Wide format: Each row is an instance, and each column is a variable (in addition to patient ID and target/outcome variable)
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "Wide format: Each row is an instance, and each column is a variable (in addition to patient ID and target/outcome variable)"
    #check if all data columns is datadict rows
    var_not_in_dd = data.columns[~data.columns.isin(dd["variable name"])]
    #rows in data not in dd - check failed
    if len(var_not_in_dd) > 0 :
        error = f"There are columns not described in the Data Dictionary. For instance: {var_not_in_dd[0]}"
        sheet_row[3] = error
        sheet_row[0] = "Fail"
    #check passed
    else:
      sheet_row[0] = "Pass"
    #add row to output sheet
    sheet_row[1] = "Yes"
    sheet_out.loc[1] = sheet_row
    #endregion

    #region 2 Each patient has a unique identifier (ID)
    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "Each patient has a unique identifier (ID)"

    #no ID - check failed
    if len(id_row) == 0:
        error = "No column has Role as Identifier in Data Dictionary."
        sheet_row[3] = error
        sheet_row[0] = "Fail"
    #ID found
    else:
        #(first)ID is in data
        if id_col.iloc[0] in data.columns:
            ids = data[id_col.iloc[0]]
            if missing_values[id_col.iloc[0]].any():
                sheet_row[0] = "Fail"
                error = "At least one identifier is missing."
            elif ids.is_unique:
                sheet_row[0] = "Pass"
                error = ""
            #duplicate IDs present -check failed
            else:
                id_dubs = ids[ids.duplicated()]
                sheet_row[0] = "Fail"
                error = f"Some IDs are duplicated. {len(id_dubs)} additional occurrences."
        #(first) ID not present - check failed
        else:
            sheet_row[0] = "Fail"
            error = f"The column with Role as Identifier {id_col.iloc[0]} is not in Data."

    sheet_row[3] = error
    sheet_row[1] = "Yes"
    sheet_out.loc[2] = sheet_row
    #endregion

    #region 3 No Unicode character
    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "No Unicode character"
    #costum defined char list?
    #char_allowed = string.ascii_lowercase + string.digits
    #function for checking for non-standard character
    def check_cha(x):
        y = False
        for i in str(x):
            if i not in string.printable:
                y = True
        return y

    #check columns
    col_wrong = data.columns[data.columns.map(lambda x : check_cha(x))]
    #check elements in data
    data_wrong = data[data.map(lambda x : check_cha(x))]
    data_wrong.dropna(axis = 0, how="all", inplace= True)
    data_wrong.dropna(axis = 1, how="all", inplace= True)
    #wrong char in col - failed
    if len(col_wrong) > 0:
        sheet_row[0] = "Fail"
        error = f"There are columns with non-standard characters in data. For instance: {col_wrong[0]}."
    #wrong char in values - failed
    elif len(data_wrong) > 0:
        sheet_row[0] = "Fail"
        wrong_example = data_wrong.notna().idxmax()
        error = f"There are values with non-standard characters in data. For instance: {data_wrong[wrong_example.index[0]].loc[wrong_example.iloc[0]]}."
    #all in allowed chars - passed
    else:
        sheet_row[0] = "Pass"
        error = ""

    #add row to output sheet
    sheet_row[3] = error
    sheet_row[1] = "Yes"
    sheet_out.loc[3] = sheet_row

    #endregion

    #region 4 No duplicate rows and columns
    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "No duplicate rows and columns"

    # Compare normalized column contents, even when their names differ.
    # Agreement between explicitly paired source identifiers is expected.
    linked = {}
    if "match id" in id_row:
        for name, ref in zip(id_col, id_row["match id"]):
            if ref in set(id_col) and ref != name:
                linked[name] = ref
    if "match column" in dd:
        # Only non-analytic copies may duplicate independently retained fields.
        for _, row in dd[dd["role"] == "other"].iterrows():
            ref = row["match column"]
            if isinstance(ref, str) and ref and ref in data and ref != row["variable name"]:
                linked[row["variable name"]] = ref
    duplicate_column = _duplicate_column(data, linked)
    if data.duplicated().any():
        sheet_row[0] = "Fail"
        error = "There are duplicated rows in data."
    elif duplicate_column is not None:
        sheet_row[0] = "Fail"
        error = f"Duplicated column contents in {duplicate_column}."
    else:
        sheet_row[0] = "Pass"
        error = ""

    #add row to output sheet
    sheet_row[3] = error
    sheet_row[1] = "Yes"
    sheet_out.loc[4] = sheet_row

    #endregion

    #region 5 Test if first column is patient ID
    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "First column is patient ID"
    #more than one ID - check failed
    if len(id_row) > 1:
        sheet_row[0] = "Fail"
        error = "Multiple columns have Role as Identifiers"
    #no ID - check failed
    elif len(id_row) == 0:
        sheet_row[0] = "Fail"
        error = "No column has Role as Identifier in Data Dictionary"
    #exactly one ID
    elif len(id_row) == 1:
        #ID first column in Data - check passed
        if data_full.columns[0] == id_col.iloc[0]:
            error = ""
            sheet_row[0] = "Pass"
        #ID not first column - check failed
        else:
            sheet_row[0] = "Fail"
            error = f"Column with Role as Identifier is: {id_col.iloc[0]}. First column is: {data_full.columns[0]}."
    #add row to output sheet
    sheet_row[3] = error
    sheet_row[1] = "Yes"
    sheet_out.loc[5] = sheet_row
    #endregion

    #region 6 Last column is the outcome variable or the main outcome in the case of multiple outcomes
    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "Last column is the outcome variable or the main outcome in the case of multiple outcomes"
    outcome_row =  dd[dd.role == "outcome"]
    outcome_col = outcome_row["variable name"].values
    #no outcome - check failed
    if len(outcome_row) == 0:
        sheet_row[0] = "Fail"
        error = "No column has Role as outcome in Data Dictionary"
    #check if outcome is last
    else:
        #(one of) outcome last column in Data - check passed
        if data_full.columns[-1] in outcome_col:
            error = ""
            sheet_row[0] = "Pass"
        #outcome not last column - check failed
        else:
            sheet_row[0] = "Fail"
            error = f"Declared outcome columns: {', '.join(map(str, outcome_col))}. Last column: {data_full.columns[-1]}."
    #add row to output sheet
    sheet_row[3] = error
    sheet_row[1] = "Yes"
    sheet_out.loc[6] = sheet_row
    #endregion

    #region 7 (8) (13) No further separator (e.g., “,” for numbers with four digits or longer such as 1,050,099) and no extra characters “()”,”[]”, “<>”, “//”, “||” and ”{}”. The only acceptable separator is the decimal point.
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "No further separator (e.g., “,” for numbers with four digits or longer such as 1,050,099) and no extra characters “()”,”[]”, “<>”, “//”, “||” and ”{}”. The only acceptable separator is the decimal point"

    # Accept a leading minus and one decimal point, with at least one digit.
    decimal = r"-?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)"
    sheet_row[0] = "Pass"
    error = ""
    if not len(conts.columns):
        notes[7] = 'No columns marked as "continuous" found'
    for col in conts.columns:
        present = conts.loc[~missing_values[col], col]
        invalid = present[~present.astype("string").str.fullmatch(decimal)]
        if not invalid.empty:
            sheet_row[0] = "Fail"
            error = f"Invalid decimal in {col}. For instance: {invalid.iloc[0]}"
            break

    #add row to output sheet
    sheet_row[1] = "Yes"
    sheet_row[3] = error
    sheet_out.loc[7] = sheet_row
    #endregion

    #region 8 (7) All missing entries are indicated by the same entry (e.g., either "missing" or an empty field for not available)
    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "All missing entries are indicated by the same entry (e.g., either \"missing\" or an empty field for not available) "
    #NaN present in data - check failed
    if data.isnull().values.any():
        sheet_row[0] = "Fail"
        idx, idy = np.where(pd.isnull(data))
        error = f"There are NaN values in data. For instance column: {data.columns[idy[0]]} row: {data.index[idx[0]]} in data."
    #"na" present in data - check failed
    elif (data == "na" ).any().any():
        sheet_row[0] = "Fail"
        idx, idy = np.where(data == "na")
        error = f"There are \"na\" values in data. For instance column: {data.columns[idy[0]]} row: {data.index[idx[0]]} in data."
    #"-" present in data - check failed
    elif (data == "-" ).any().any():
        sheet_row[0] = "Fail"
        idx, idy = np.where(data == "-")
        error = f"There are \"-\" values in data. For instance column: {data.columns[idy[0]]} row: {data.index[idx[0]]} in data."
    #both empty fields and "missing" present in data - check failed
    elif (data == "" ).any().any() and (data == "missing").any().any():
        sheet_row[0] = "Fail"
        idx, idy = np.where(data == "")
        jdx, jdy = np.where(data == "missing")
        error = f"There are \"missing\" and empty values in data. For instance column: {data.columns[idy[0]]} row: {data.index[idx[0]]}, and column: {data.columns[jdy[0]]} row: {data.index[jdx[0]]} in data."
    #no errors found - check passed
    else :
        error = ""
        sheet_row[0] = "Pass"
    #add row to output sheet
    sheet_row[3] = error
    sheet_row[1] = "Yes"
    sheet_out.loc[8] = sheet_row
    #endregion

    #region 9 (10) (20) No instance has all-missing variables

    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "No observation or column is entirely missing"

    # An identifier alone does not constitute a measurement.
    observations = missing_values.drop(columns=id_col.tolist(), errors="ignore")
    empty_rows = observations.all(axis=1)
    empty_cols = data.columns[missing_values.all(axis=0)]
    if len(data.index) == 0:
        sheet_row[0] = "Fail"
        error = "The dataset contains no rows."
    elif empty_rows.any():
        sheet_row[0] = "Fail"
        error = f"All non-identifier values are missing in row {data.index[empty_rows][0]}."
    elif len(empty_cols):
        sheet_row[0] = "Fail"
        error = f"All values are missing in column {empty_cols[0]}."
    else:
        sheet_row[0] = "Pass"
        error = ""

    #add row to output sheet
    sheet_row[1] = "Yes"
    sheet_row[3] = error
    sheet_out.loc[9] = sheet_row
    #endregion

    #region 10 (15) (10) A data dictionary (codebook) is provided that defines all variables, their types (categorical, ordinal, and interval) and units (e.g. kg)
    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "A data dictionary (codebook) is provided that defines all variables, their types (continuous, categorical or date and time) and units (e.g., kg)"

    #columns in data not in dd - check failed
    if len(var_not_in_dd) > 0 :
        error = f"There are columns not described in the Data Dictionary. For instance: {var_not_in_dd[0]}"
        sheet_row[0] = "Fail"
    #variable type not defined for all data columns - check failed
    elif "units" not in dd.columns:
        error = "No column named \"units\" in Data Dictionary."
        sheet_row[0] = "Fail"
    #There are missing values in units column - check failed
    elif (dd.units.isna() | dd.units.eq("")).any():
        example = dd.loc[(dd.units.isna() | dd.units.eq("")), "variable name"].iloc[0]
        error = f"There are missing values in the \"units\" column in the Data Dictionary. For instance for: {example}."
        sheet_row[0] = "Fail"
    else:
        sheet_row[0] = "Pass"
        error = ""

    #add row to output sheet
    sheet_row[1] = "Yes"
    sheet_row[3] = error
    sheet_out.loc[10] = sheet_row
    #endregion

    #region 11 (12) (22) The actual data values for continuous variables are within the range listed in data dictionary (Check consistency between data dictionary and actual data values)

    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "The actual data values for continuous variables are within the range listed in data dictionary"

    cont_flag = 0
    cont_comment = 0

    if flag_range == 1:
        for i in data_float.columns:
            if cont_flag == 0:
                range_values = str(dd.loc[dd["variable name"] == i, "categories or range"].iloc[0]).split(";")

                if len(range_values) != 2:
                    cont_flag = 2
                else:
                    try:
                        r_1, r_2 = map(float, range_values)
                    except (TypeError, ValueError):
                        cont_flag = 2

                if cont_flag == 2:
                    error = f"Range is not listed correctly in Data Dictionary with two numerical values separeted by a \";\". For instance for variable: {i}."
                elif data_float[i].dropna().between(r_1,r_2).all() == False:
                    cont_flag = 1
                    bad_cont = i
                    bad_cont_val = data_float[i].dropna()[~data_float[i].dropna().between(r_1,r_2)].iloc[0]
                elif len(data_float[i].dropna()) == 0:
                    cont_comment = 1
                    bad_cont = i

    if flag_range == 0:
            sheet_row[0] = "Fail"
            error = f"There are no column called \"Categories or range\" in the Data Dictionary"

    elif cont_flag == 0:
            sheet_row[0] = "Pass"
            error = ""
            if len(cont_n) == 0:
                notes[11] = "No variables marked as \"continuous\" found"
            elif cont_comment == 1:
                notes[11] = f"Variable {bad_cont} has no numerical values."

    else:
        sheet_row[0] = "Fail"
        error = "There are values outside of the range defined in the Data Dictionary"

    sheet_row[1] = "Yes"
    sheet_row[3] = error
    if sheet_row[0] == "Pass" and any(
        (data_float[c].isna() & ~missing_values[c]).any() or not data_float[c].notna().any()
        for c in cont_n
    ):
        sheet_row[0] = "Unknown"
        sheet_row[1] = "No"
        sheet_row[3] = "A numeric range cannot be verified for missing or unparseable measurements."
    sheet_out.loc[11] = sheet_row

    #endregion

    #region 12 (9) (17) Categorical variables have all their categories listed in the data dictionary  (All the entries for each variable follow the same format (units for numerical variables and categories for categorical variables)
    #set up line for output sheet)
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "Categorical variables have all their categories listed in the data dictionary"

    cat_flag = 0

    if flag_range == 1:
        for i in cat_cols:
            #get potential catogirical values from dd
            cat_values = str(dd.loc[dd["variable name"] == i, "categories or range"].iloc[0]).split(";")
            #remove white space
            cat_values = [cat_val.strip() for cat_val in cat_values]

            #check all values are in potential values
            if cat_flag == 0 and not set(data[i].unique()).issubset(cat_values):
                cat_flag = 1
                bad_cat = i
                bad_cat_val = list(set(data[i].unique()) - set(cat_values))[0]

    #no range column - check failed
    if flag_range == 0:
            sheet_row[0] = "Fail"
            error = f"There are no column called \"Categories or range\" in the Data Dictionary"
    #no values not listed found - check passed
    elif cat_flag == 0:
            sheet_row[0] = "Pass"
            error = ""
            if len(cat_cols) == 0:
                notes[12] = "No non-ID columns marked as \"categorical\" found"
    #categories not listed found - check failed
    else:
        sheet_row[0] = "Fail"
        error = f"There are rare categories in the data not listed in the Data Dictionary. For instance: [{bad_cat_val}] in column: {bad_cat}."

    #add row to output sheet
    sheet_row[3] = error
    sheet_row[1] = "Yes"
    sheet_out.loc[12] = sheet_row
    #endregion

    #region 13 (14) (9) Rare categories in categorical variables are grouped
    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "Rare categories in categorical variables are grouped"

    flag_c = 1
    for i in cat_cols:
        freq = data[i].value_counts(normalize=True, ascending=True)
        freq_rare = freq[freq < 0.05]
        if len(freq_rare > 0):
            flag_c = 0
            rare_col = i
            rare_1 = freq_rare.index[0]
            #rare_2 = freq_rare.index[1]
    #No rare categories found - check passed
    if flag_c == 1:
                sheet_row[0] = "Pass"
                error = ""
                if len(cat_cols) == 0:
                    notes[13] = "No non-ID columns marked as \"categorical\" found"
    else:
            sheet_row[0] = "Fail"
            error = f"There are rare categories in data. For instance: [{rare_1}] in column: {rare_col}."

    sheet_row[3] = error
    sheet_row[1] = "Yes"
    sheet_out.loc[13] = sheet_row
    #endregion

    #region 14 (11) (21) Perfectly collinear variables are removed

    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "No pair of variables has absolute correlation above 0.999"

    corr_matrix = data_float_comb.corr()
    off_diagonal = ~np.eye(len(corr_matrix), dtype=bool)
    perf_corr = corr_matrix.where((corr_matrix.abs() > 0.999) & off_diagonal)

    perf_corr = perf_corr.dropna(how = 'all', axis = 0)
    perf_corr = perf_corr.dropna(how = 'all', axis = 1)

    #check passed
    if len(perf_corr) == 0:
        sheet_row[0] = "Pass"
        error = ""
    #check failed
    else:
        error = f"Absolute correlation exceeds 0.999 for {perf_corr.columns[0]} and {perf_corr.notna().idxmax()[perf_corr.columns[0]]}."
        sheet_row[0] = "Fail"

    #add row to output sheet
    sheet_row[1] = "Yes"
    sheet_row[3] = error
    sheet_out.loc[14] = sheet_row
    #endregion

    #region 15 (13) (24) Irrelevant observations that could skew the results or cause bias (e.g., outliers or extreme values that do not reflect normal conditions) are removed

    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = "Irrelevant observations that could skew the results or cause bias (e.g., outliers or extreme values that do not reflect normal conditions) are removed"

    out_flag = 0
    cont_comment = 0

    for i in data_float.columns:
        if out_flag == 0:
            #check if not all NaN
            if len(data_float[i].dropna()) > 0:
                #get interquantile range
                q1 = data_float[i].quantile(.25)
                q3 = data_float[i].quantile(.75)
                iqr = q3 - q1

                #find outliers
                outliers = data_float[i].dropna()[~data_float[i].dropna().between((q1-3*iqr),(q3+3*iqr))]

                if len(outliers) > 0:
                    out_flag = 1
                    cont_out = i
                    cont_out_val = outliers.iloc[0]
            #if all NaN
            elif cont_comment == 0:
                cont_out = i
                cont_comment = 1

    #no outliers found - check passed
    if out_flag == 0:
        sheet_row[0] = "Pass"
        error = ""
        if len(cont_n) == 0:
            notes[15] = "No variables marked as \"continuous\" found"
        elif cont_comment == 1:
            notes[15] = f"Variable {cont_out} has no numerical values."

    else:
        sheet_row[0] = "Fail"
        error = f"There are outliers in the data. For instance variable: {cont_out} has value: {cont_out_val}."

    sheet_row[1] = "Yes"
    sheet_row[3] = error
    sheet_out.loc[15] = sheet_row
    #endregion

    for number, description in _MANUAL_CHECKS.items():
        sheet_out.loc[number] = ["Unknown", "No", description, ""]

    return ValidationReport(sheet_out, notes)


def review_dataset(data, dictionary, **options):
    """Run the revised checks. See daims_review.review_dataset for options."""
    from daims_review import review_dataset as review
    return review(data, dictionary, **options)
