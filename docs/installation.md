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

The Python package is called [`daims-validation`](https://pypi.org/project/daims-validation/). The GitHub version (0.2.0a3) includes the revised checklist and Data-centric ML/AI Guide. The earlier PyPI release (0.1.0a3) predates these changes.

Use a Python 3.11 environment. If you already extracted the ZIP, open the folder containing `pyproject.toml`. Otherwise, clone the repository and enter its folder.

```sh
git clone https://github.com/PERSIMUNE/DAIMS.git
cd DAIMS
```

Install the app and its screening dependencies, then launch it.

```sh
python -m pip install .
daims-app
```

The dot refers to the current folder. Python 3.10 supports the core checks only. The app and full screening tools require Python 3.11 or later.

## Optional language models

For free text, choose one or more languages under **Screen names and places in free text**. DAIMS downloads each selected [spaCy model](https://spacy.io/models) once to the computer running the app. Japanese also downloads a [Sudachi dictionary](https://pypi.org/project/SudachiDict-core/20261015/) on first use. You can then use the selected models offline. Leave the selection empty to skip this step.

For mixed-language text, including Arabic, Hindi and Persian, select **Multilingual (GLiNER)**. The local start files include this option. With pip, use `python -m pip install ".[gliner]"` in the project folder. The first selection downloads about 596 MB. The local test used about 2 GB of memory. Check 24 treats matches as [possible identifiers for review](../evaluation/reproducibility.md#optional-multilingual-screening).

Check 24 still screens structured identifiers such as email addresses. Check 18 assesses the language of longer passages independently.

[Using DAIMS in Python](python.md)
