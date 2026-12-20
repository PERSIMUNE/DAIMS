# Daily ward occupancy

These synthetic observations represent the occupied beds at midnight in one 40-bed ward for 364 consecutive days from 6 January 2025. No patient records were used. A weekly pattern was constructed by adding a random integer between −3 and 3 to weekday values of 25, 29, 32, 31, 28, 23 and 21 (Monday through Sunday, Python random.Random seed 632).

The example asks how many beds will be occupied on each of the next seven days. The calendar date is known in advance. Compare each forecast with the observation for the same weekday one week earlier. Evaluate at successive forecast dates using only earlier observations. A count of occupied beds measures occupancy, which may be constrained by capacity. It cannot measure unmet demand.

Use occupancy-data.csv with occupancy-dictionary.csv. Include the dataset profile in the exported workbook. Check 2 flags the repeated ward identifier because it tests uniqueness across rows. The unit of observation is a ward on a given day. The combination of ward and day is unique.

The profile describes a single time series. The weekly pattern and forecast horizon are supplied by the worked example. The report alone does not determine either.
