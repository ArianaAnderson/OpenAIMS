#!/bin/sh
# Rebuild the data files. Give the folder that holds the two Qualtrics exports.
#   sh tools/import.sh ~/Downloads
cd "$(dirname "$0")/.." && python3 tools/import_qualtrics.py "$1"/BlockShow*.qsf "$1"/Master*.qsf
