# Datasheet for AI and medical datasets: "add dataset name here"

This form is intended to assist with documentation for medical datasets and expands upon the work by Gebru et al. (1). Data documentation in this format has been conducted in recent years following the introduction of the concept in machine learning communities to enhance reproducibility and mitigate bias (2). We modified and added questions that are more relevant for medical research. The modification consists of replacing the terms and examples that are less familiar to medical experts with those that they may use more frequently. In addition, instructions, definitions, and correspondence are added to facilitate responding to the questions and versioning the documentation. The completed documentation could additionally serve as supplementary information for research articles and grant applications. Furthermore, it provides researchers with in-depth and practical information about the dataset and permits them to be more informed about which machine learning and statistical approaches are most relevant and appropriate to apply.

## Instructions:
Please first read the definitions and then continue with responding to the questions. 
If a question is not relevant for the dataset, please respond by “not relevant, because …”.
If you do not have the information needed to respond to a question, please respond by “information not available”.
In response to “Any other comments?”, either respond with “no further comments”, or add any comment about that section that might not be covered by the questions.
Please do not modify the questions.
Please do not leave any question unanswered.
At the end of the form please specify the persons who have responded to each section.
If any reference was required, use a standard citation format such as Vancouver and insert the bibliography in the section for References.
After filling out the form, please rename it with this format: for example, if the dataset name is “Danish Cancer Cohort” name the file to “DAIMS_DanishCancerCohort_DDMMYYYY.docx” in which DDMMYYYY is the date the file is filled out. This is used for file versioning, as updates may be required in the future.
Definitions
Dataset: a computer file containing the data. It could be in a format of a table like a CSV file (also known as tabular or structured data) or it could be in more complex form such as image or sequencing files.
Instance: a data point, record, or sample that can be described for each individual (e.g., a row in a tabular dataset)
Feature: in datasets, features are the same as variables, such as age or sex.
data splits: data can be split to train/development and test sets either randomly or based on criteria, for example if data come from multiple hospitals or hospital departments, etc.

## 1) Motivation

The questions in this section are primarily intended to encourage dataset creators to clearly articulate their reasons for creating the dataset and to promote transparency about funding interests.

### a) For what purpose was the dataset created? 

Was there a specific task in mind? Was there a specific gap that needed to be filled? Please provide a description.
Response:

### b) Who created the dataset (e.g., which team, research group) and on behalf of which entity (e.g., company, institution, organization)?
Response:

### c) Who funded the creation of the dataset? 

If there is an associated grant, please provide the name of the grantor and the grant name and number.
Response:


### d) Any other comments?
Response:

## 2) Composition

Most of these questions are intended to provide dataset consumers with the information they need to make informed decisions about using the dataset for specific tasks. The answers to some of these questions reveal information about compliance with the EU’s General Data Protection Regulation (GDPR) or comparable regulations in other jurisdictions.

### a) Are there multiple types of instances (e.g., text, images, videos, time series, voice recordings, sequencing files, complex/multidimensional signals)?

Please provide a description.
Response:

### b) How many instances are there in total (of each type, if appropriate)?
Response:

### c) Does the dataset contain all available instances or is it a subset (not necessarily random) of instances from a larger set?

If the dataset is a subset from a larger dataset, then what is the larger set?
Response:

### d) What data does each instance consist of? 

“Raw” data (e.g., unprocessed text or images) or features? In either case, please provide a description.
Response:

### e) Is there a label, target, or outcome (e.g., mortality) associated with each instance?

If so, please provide a description.
Response:


### f) Is any information missing from individual instances?

If so, please provide a description, explaining why this information is missing (e.g., because it was unavailable). This does not include intentionally removed information, but might include, for example, redacted text.
Response:

### g) Are relationships between individual instances made explicit (e.g., family links, multiple instances from the same patients)?

If so, please describe how these relationships are made explicit.
Response:

### h) Are there recommended data splits (e.g., training, development/validation, testing)?

If so, please provide a description of these splits, explaining the rationale behind them.
Response:

### i) Are there any similar datasets?

For example, there could be a publicly available data similar to the dataset described here. If so, please mention. By “similar”, it means that there could be possibilities to use such datasets for further (external) validations.
Response:

### j) Is the dataset self-contained, or does it link to or otherwise rely on external resources (e.g., websites, public databases, other datasets)?

If it links to or relies on external resources, a) are there guarantees that they will exist, and remain constant over time; b) are there official archival versions of the complete dataset (i.e., including the external resources as they existed at the time the dataset was created); c) are there any restrictions (e.g., licenses, fees) associated with any of the external resources that might apply to a future user? Please provide descriptions of all external resources and any restrictions associated with them, as well as links or other access points, as appropriate.
Response:

### k) Does the dataset contain data that might be considered confidential (e.g., data that are protected by legal privilege or by doctor-patient confidentiality, data that include the content of individuals’ non-public communications)?

If so, please provide a description.
Response:

### l) Does the dataset contain data that, if viewed directly, might be offensive, insulting, threatening, or might otherwise cause anxiety?

If so, please describe why.
Response:

### m) Does the dataset relate to only non-humans (e.g., animals, chemical substances)? 

If yes, you may skip the remaining questions in this section.
Response:

### n) Does the dataset identify any subpopulations (e.g., by age, gender)?

If so, please describe how these subpopulations are identified and provide a description of their respective distributions within the dataset.
Response:

### o) Is it possible to identify individuals (i.e., one or more natural persons), either directly or indirectly (i.e., in combination with other data) from the dataset?

If so, please describe how.
Response:

### p) Does the dataset contain data that might be considered sensitive in any way (e.g., data that reveals racial or ethnic origins, sexual orientations, religious beliefs, political opinions or union memberships, or locations; financial or health data; biometric or genetic data; forms of government identification, such as social security numbers; criminal history)?

If so, please provide a description.
Response:

### q) Any other comments?
Response:

## 3) Collection process

The answers to questions here may provide information that allow others to reconstruct the dataset without having access to it.
### a) How was the data associated with each instance acquired?

Were the data directly observable (e.g., raw text, movie ratings), reported by subjects (e.g., survey responses), or indirectly inferred/derived from other data (e.g., part-of-speech tags, model-based guesses for age or language)? If data were reported by subjects or indirectly inferred/derived from other data, were the data validated/verified? If so, please describe how.
Response:

### b) What mechanisms or procedures were used to collect the data (e.g., hardware apparatus or sensor, manual human curation, software program, software API)?

How were these mechanisms or procedures validated?
Response:

### c) If the dataset is a sample from a larger set, what was the sampling strategy (e.g., deterministic, probabilistic with specific sampling probabilities)?
Response:

### d) Who was involved in the data collection process (e.g., students, crowdworkers, contractors) and how were they compensated (e.g., how much were crowdworkers paid)?
Response:

### e) Over what timeframe was the data collected?

Does this timeframe match the creation timeframe of the data associated with the instances (e.g., recent crawl of old news articles)? If not, please describe the timeframe in which the data associated with the instances was created.
Response:

### f) Were any ethical review processes conducted (e.g., by an institutional review board)?

If so, please provide a description of these review processes, including the outcomes, as well as a link or other access point to any supporting documentation.
Response:

### g) Does the dataset relate to only to non-humans (e.g., animals, chemical substances)?

If yes, you may skip the remainder of the questions in this section.
Response:

### h) Did you collect the data from the individuals in question directly, or obtain it via third parties or other sources (e.g., websites)?
Response:

### i) Were the individuals in question notified about the data collection?

If so, please describe (or show with screenshots or other information) how notice was provided, and provide a link or other access point to, or otherwise reproduce, the exact language of the notification itself.
Response:


### j) Did the individuals in question consent to the collection and use of their data?

If so, please describe (or show with screenshots or other information) how consent was requested and provided, and provide a link or other access point to, or otherwise reproduce, the exact language to which the individuals consented.
Response:

### k) If consent was obtained, were the consenting individuals provided with a mechanism to revoke their consent in the future or for certain uses?

If so, please provide a description, as well as a link or other access point to the mechanism (if appropriate).
Response:

### l) Has an analysis of the potential impact of the dataset and its use on data subjects (e.g., a data protection impact analysis) been conducted?

If so, please provide a description of this analysis, including the outcomes, as well as a link or other access point to any supporting documentation.
Response:


### m) Any other comments?
Response:

## 4) Preprocessing, cleaning, labeling

The questions in this section are intended to provide dataset consumers with the information they need to determine whether the “raw” data has been processed in ways that are compatible with their chosen tasks. 

### a) Data quality checklist

For tabular data, record Pass, Fail or Not applicable for each criterion. Leave the result blank if evidence is missing. A pass covers the checks performed. Confirm the study context and review flagged values against source records.

| No. | Criterion | Result | Notes |
|---|---|---|---|
| 1 | Each row represents one observation and each column represents one variable listed in the data dictionary | | |
| 2 | Each row has a unique observation key, such as a patient identifier combined with a visit number for repeated visits | | |
| 3 | Column names and values contain no symbols indicating text decoding errors or unexpected control characters | | |
| 4 | No duplicate rows or columns remain after formatting is standardised | | |
| 5 | Identifier columns listed in the data dictionary are present and are not copied into predictor columns | | |
| 6 | Outcome columns listed in the data dictionary are present and are not copied into predictor columns | | |
| 7 | Continuous variables contain numbers in a recognised format, allowing for the specified thousands separator | | |
| 8 | Each variable uses a consistent code for missing values unless separate codes indicate different reasons | | |
| 9 | Each row contains at least one value other than an identifier, and no analysed column is empty | | |
| 10 | The data dictionary defines each variable, its type and its units, or indicates that it is unitless | | |
| 11 | Values of continuous variables fall within the ranges specified in the data dictionary | | |
| 12 | All observed categories, excluding identifiers, are listed in the data dictionary | | |
| 13 | Rare categories are grouped when clinically appropriate or retained with a documented reason | | |
| 14 | Exact or near-linear relationships among predictors are resolved or justified | | |
| 15 | Extreme values are absent or have been checked against the original records | | |
| 16 | Dates and times follow the formats specified in the data dictionary | | |
| 17 | Decimal and thousands separators are used consistently within each variable | | |
| 18 | Text follows the language and writing system specified in the data dictionary, where applicable | | |
| 19 | Coded values follow the specified terminology and version, using standard codes where applicable | | |
| 20 | Each variable uses consistent definitions and units. Category labels match the capitalisation in the data dictionary | | |
| 21 | Suspected errors, such as invalid numbers or dates in the wrong order, are verified and corrected or excluded if confirmed | | |
| 22 | Codes for missing values indicate the reasons specified in the data dictionary | | |
| 23 | Variables unrelated to the research question are excluded from the analysis. For prediction, only information available at prediction time is used | | |
| 24 | The dataset contains no direct personal identifiers, such as names, home addresses or national identification numbers | | |

### b) Was any other preprocessing, cleaning, labeling of the data done (e.g., removal of human DNA or low-quality reads from sequencing data, marking regions of interest in image data, tumor/infection characterization by software or visual inspection, discretization or bucketing, tokenization, part-of-speech tagging, feature extraction)?

If so, please provide a description.
Response:

### c) Are there any considerations for measurement/observational error in the processes involved to prepare the dataset?

It could be for example, variables in the dataset with known levels/percentages of measurement error provided by the measurement device/apparatus.
Response:

### d) Are there any remaining cleaning or preprocessing required in the dataset?

For example, there could be a percentage of samples waiting for cleaning or preprocessing. There might also be multiple tables of data in the dataset, and they could be merged but have not merged yet. 
Response:

### e) Was the “raw” data saved in addition to the preprocessed, cleaned, labeled data (e.g., to support unanticipated future uses)?

If so, please provide a link or other access point to the “raw” data.
Response:

### f) Is the software used to preprocess, clean, and label the instances available?
If so, please provide a link or other access point.
Response:

### g) Does the dataset include any synthetic or imputed data?
If so, please describe it.
Response:

### h) Are there variables in the dataset that are equivalents of the outcome (e.g., heart disease and coronary artery disease) or could be considered as secondary outcomes (outcomes of outcomes such as cardiac failure/arrest and death)?
If so, please describe it.
Response:

### i) Any other comments?
Response:

## 5) Uses

These questions are intended to encourage dataset creators to reflect on the tasks for which the dataset should and should not be used. By explicitly highlighting these tasks, dataset creators can help dataset consumers to make informed decisions, thereby avoiding potential risks or harms.
### a) Has the dataset already been used for a particular task?

For example, it could be statistical analysis (e.g., logistic regression, survival analysis). If so, please mention if there has been any conclusion or inference about the dataset. 
Response:

### b) Has the dataset been used for any other tasks?

If so, please provide a description.
Response:

### c) Is there a repository that links to any or all papers or systems that use the dataset?

If so, please provide a link or other access point.
Response:

### d) What (other) tasks could the dataset be used for?
Response:

### e) Is there anything about the composition of the dataset or the way it was collected and preprocessed, cleaned, labeled that might impact future uses?

For example, is there anything that a future user might need to know to avoid uses that could result in unfair treatment of individuals or groups (e.g., stereotyping, quality of service issues) or other undesirable harms (e.g., financial harms, legal risks) If so, please provide a description. Is there anything a future user could do to mitigate these undesirable harms?
Response:

### f) Are there tasks for which the dataset should not be used?

If so, please provide a description.
Response:

### g) Any other comments?
Response:

6)	Distribution

### a) Will the dataset be distributed to third parties outside of the entity (e.g., company, institution, organization) on behalf of which the dataset was created? 

If so, please provide a description.
Response:

### b) How will the dataset be distributed (e.g., tarball on website, API, GitHub)?

Does the dataset have a digital object identifier (DOI)?
Response:


### c) When will the dataset be distributed?
Response:

### d) Will the dataset be distributed under a copyright or other intellectual property (IP) license, and/or under applicable terms of use (ToU)?

If so, please describe this license and/or ToU, and provide a link or other access point to, or otherwise reproduce, any relevant licensing terms or ToU, as well as any fees associated with these restrictions.
Response:

### e) Have any third parties imposed IP-based or other restrictions on the data associated with the instances?

If so, please describe these restrictions, and provide a link or other access point to, or otherwise reproduce, any relevant licensing terms, as well as any fees associated with these restrictions.
Response:


### f) Do any export controls or other regulatory restrictions apply to the dataset or to individual instances?

If so, please describe these restrictions, and provide a link or other access point to, or otherwise reproduce, any supporting documentation.
Response:

### g) Any other comments?
Response:

## 7) Maintenance

These questions are intended to encourage dataset creators to plan for dataset maintenance and communicate this plan with dataset consumers.
### a) Who is supporting/hosting/maintaining the dataset?
Response:

### b) How can the owner/curator/manager of the dataset be contacted (e.g., email address)?
Response:

### c) Is there an erratum?

If so, please provide a link or other access point.
Response:

### d) Will the dataset be updated (e.g., to correct labeling errors, add new instances, delete instances)?

If so, please describe how often, by whom, and how updates will be communicated to users (e.g., mailing list, GitHub)?
Response:

### e) If the dataset relates to people, are there applicable limits on the retention of the data associated with the instances (e.g., were individuals in question told that their data would be retained for a fixed period of time and then deleted)?

If so, please describe these limits and explain how they will be enforced.
Response:

### f) Will older versions of the dataset continue to be supported/hosted/maintained?

If so, please describe how. If not, please describe how its obsolescence will be communicated to users.
Response:

### g) If others want to extend, augment, build on, or contribute to the dataset, is there a mechanism for them to do so?

If so, please provide a description. Will these contributions be validated/verified? If so, please describe how. If not, why not? Is there a process for communicating/distributing these contributions to other users? If so, please provide a description.
Response:

### h) Any other comments?
Response:

## 8) Correspondence

Please specify the authors who filled out the form in the following table. It will be used to contact relevant authors for future enquiries. The information provided in this documentation is confirmed by the authors contributed to each section.

| Name | Email | Affiliation | Sections* |
|------|-------|-------------|-----------|
|      |       |             |           |
|      |       |             |           |

*Section: 1) Motivation, 2) Composition, 3) Collection process, 4) Preprocessing/cleaning/labeling 5) Uses, 6) Distribution, 7) Maintenance. Only mention by numbers separated by comma, for example: 1, 4, 6.

## References
1. 	Gebru T, Morgenstern J, Vecchione B, Vaughan JW, Wallach H, Daumé H, et al. Datasheets for Datasets. 2018 Mar 23; Available from: http://arxiv.org/abs/1803.09010
2. 	Paetzold JC, McGinnis J, Shit S, Ezhov I, Büschl P, Prabhakar C, et al. Whole Brain Vessel Graphs: A Dataset and Benchmark for Graph Learning and Neuroscience (VesselGraph). 2021 Aug 30; Available from: http://arxiv.org/abs/2108.13233

