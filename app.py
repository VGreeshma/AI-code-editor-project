from flask import Flask, request, jsonify
from flask_cors import CORS
import subprocess
import tempfile
import os

app = Flask(__name__)
CORS(app)

@app.route("/run", methods=["POST"])
def run_code():
    data = request.json
    language = data["language"]
    code = data["code"]

    filename = ""
    exe_file = ""

    try:
        suffix = ".c" if language == "c" else ".cpp"

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as f:
            f.write(code.encode())
            filename = f.name

        exe_file = filename + ".exe"

        if language == "c":
            compile_cmd = ["gcc", filename, "-o", exe_file]
        else:
            compile_cmd = ["g++", filename, "-o", exe_file]

        compile_process = subprocess.run(
            compile_cmd, capture_output=True, text=True
        )

        if compile_process.returncode != 0:
            return jsonify({"error": compile_process.stderr})

        run_process = subprocess.run(
            exe_file,
            capture_output=True,
            text=True,
            shell=True
        )

        if run_process.stderr:
            return jsonify({"error": run_process.stderr})

        return jsonify({"output": run_process.stdout})

    except Exception as e:
        return jsonify({"error": str(e)})

    finally:
        if filename and os.path.exists(filename):
            os.remove(filename)
        if exe_file and os.path.exists(exe_file):
            os.remove(exe_file)


if __name__ == "__main__":
    app.run(debug=True)