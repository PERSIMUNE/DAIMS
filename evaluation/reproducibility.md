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

## Optional multilingual screening

Install the [GLiNER option](../docs/installation.md#optional-language-models) and run these commands from the repository folder. Only the first command downloads model files.

```sh
python -c "from daims_screening import prepare_model; prepare_model('gliner')"
python -m evaluation.gliner_examples
```

The [synthetic examples](gliner_examples.py) include two notes with a fictional name and place and two controls per language in Arabic, Danish, English, Hindi and Persian. The local run used the [FP16 export of GLiNER Multi v2.1](https://huggingface.co/onnx-community/gliner_multi-v2.1/tree/6ddaeb9413b0e71ad8457da1aab378a165b24058), ONNX Runtime 1.24.4 and tokenizers 0.22.2 on a CPU. DAIMS counts a cell once per category when any valid span scores above 0.5.

Both categories were flagged in 10 of 10 positive notes. Four of 10 controls also triggered a flag. This small software test checks category presence at the cell level. It does not measure exact span accuracy or establish clinical performance. Check 24 leaves flagged results open for review.
