# Reproducing DAIMS results

[Install the app using pip](../docs/installation.md#installation-using-pip) and run the commands from the repository folder.

## Reproduce the checks

Use the [paired fictional datasets](../examples/all-checks/) to examine how the 24 checks respond to known changes. For the automated tests, use Node.js 22 or later.

```sh
python -m unittest discover -s tests
python check_guide.py
python -m evaluation.probes > ../new-probes.json
```

The Python suite checks individual rules. The integration test compares the Streamlit and Excel workflows. The probes introduce one targeted problem per check. These tests assess software behaviour. They cannot establish clinical validity.

## Rebuild the public guide examples

The examples use the UCI hospital readmissions dataset and a weekly Danish influenza series from WHO FluNet. The WHO export changes over time. The reproduction script checks the selected series against its recorded SHA-256 digest and stops if the series has changed.

```sh
curl -fL 'https://archive.ics.uci.edu/static/public/296/diabetes+130-us+hospitals+for+years+1999-2008.zip' -o ../296.zip
curl -fL 'https://xmart-api-public.who.int/FLUMART/VIW_FNT?$format=csv' -o ../flu.csv
python -m evaluation.public_reports ../296.zip ../flu.csv ../reports
```
