# Install DAIMS on your computer

## Easy installation

[Download the DAIMS ZIP](https://github.com/PERSIMUNE/DAIMS/archive/refs/heads/main.zip), extract it and open the start file for your system. The first launch automatically downloads and installs the required software. After setup, you can use the checklist and guide **offline** in your browser.

| System | Start DAIMS |
| --- | --- |
| Windows 10 or 11 (x64) | Double-click **Start DAIMS.bat** |
| macOS | Double-click **Start DAIMS.command** |
| Linux (x64 or ARM64, glibc) | Run `sh "Start DAIMS.sh"` in the extracted folder |

On macOS, you can also run `sh "Start DAIMS.command"` in the extracted folder. The launchers create a local Python 3.11 environment and install the screening tools.

## Installation using pip

Use Python 3.11 or later for the checklist and guide. Install the [DAIMS Python package](https://pypi.org/project/daims-validation/) and open the local web interface.

```sh
python -m pip install --upgrade "daims-validation==0.2.0a5"
daims-app
```

For a source installation, download or clone the repository and run `python -m pip install .` from the folder containing `pyproject.toml`. Launch it with `daims-app`. Python 3.10 supports the core checks only.

## Optional language models

For free text, choose one or more languages under **Screen names and places in free text**. DAIMS downloads each selected [spaCy model](https://spacy.io/models) once to the computer running the app. Japanese also downloads a [Sudachi dictionary](https://pypi.org/project/SudachiDict-core/20261015/) on first use. You can then use the selected models offline. Leave the selection empty to skip this step.

For mixed-language text, including Arabic, Hindi and Persian, select **Multilingual (GLiNER)**. The local start files include this option. With pip, use `python -m pip install "daims-validation[gliner]==0.2.0a5"`. The first selection downloads about 596 MB. The local test used about 2 GB of memory. Check 24 treats matches as [possible identifiers for review](../evaluation/reproducibility.md#optional-multilingual-screening).

Check 24 still screens structured identifiers such as email addresses. In the app, a possible match gives Fail. If name and place screening is off or incomplete and no match is found, the result is N/A. Check 18 assesses the language of longer passages independently.

[Using DAIMS in Python](python.md)
