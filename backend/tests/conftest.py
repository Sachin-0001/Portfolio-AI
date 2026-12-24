import os

# Tests use the bundled résumé and never call Drive
os.environ['RESUME_DRIVE_FILE_ID'] = ''
