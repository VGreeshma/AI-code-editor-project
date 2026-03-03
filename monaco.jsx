import React, { useRef, useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { useLocation } from "react-router-dom";

const files = {
  "script.c": {
    name: "script.c",
    language: "c",
    value: `#include <stdio.h>

int main(){
    printf("Hello World\\n");
    return 0;
}`
  },
  "script.cpp": {
    name: "script.cpp",
    language: "cpp",
    value: `#include <iostream>
using namespace std;

int main(){
    cout << "Hello World" << endl;
    return 0;
}`
  }
};

function Monaco() {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const lang = query.get("lang") || "c";

  const [fileName, setFileName] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [explanation, setExplanation] = useState("");
  const [showOutput, setShowOutput] = useState(false);

  const editorRef = useRef(null);

  useEffect(() => {
    setFileName(lang === "c" ? "script.c" : "script.cpp");
  }, [lang]);

  const file = files[fileName];

  function handleEditorDidMount(editor) {
    editorRef.current = editor;
  }

  // RUN CODE
  const handleRun = async () => {
    const code = editorRef.current.getValue();
    setOutput("");
    setError("");
    setExplanation("");
    setShowOutput(false);

    try {
      const response = await fetch("http://localhost:5000/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: file.language, code })
      });

      const result = await response.json();

      if (result.error) {
        setError(result.error);
      } else {
        setOutput(result.output || "No Output");
      }

      setShowOutput(true);

    } catch (err) {
      setError("Backend server not running!");
      setShowOutput(true);
    }
  };

  // FIX IT BUTTON (AI)
  const handleFixIt = () => {
    window.open("https://chat.openrouter.ai", "_blank");
  };

  // EXPLANATION
  const handleExplanation = () => {
    let msg = "There is a syntax or logical error. Check semicolons and headers.";
    setExplanation(msg);
  };

  const handleExit = () => {
    setShowOutput(false);
    setError("");
    setExplanation("");
  };

  if (!file) return null;

  return (
    <div style={{ padding: "10px" }}>
      <h3 style={{ textAlign: "center" }}>
        {file.language === "c" ? "C" : "C++"} Compiler
      </h3>

      <button className="btn btn-success mb-2" onClick={handleRun}>
        ▶ Run
      </button>

      <div style={{ display: "flex", height: "80vh" }}>

        {/* LEFT EDITOR */}
        <div style={{ flex: 1, borderRight: "2px solid gray" }}>
          <Editor
            key={file.name}
            height="100%"
            theme="vs-dark"
            onMount={handleEditorDidMount}
            path={file.name}
            language={file.language}
            value={file.value}
          />
        </div>

        {/* RIGHT OUTPUT */}
        {showOutput && (
          <div style={{ flex: 1, padding: "10px", background: "#f4f4f4" }}>
            <h5>Output</h5>

            {output && (
              <pre style={{ background: "#222", color: "lime", padding: "10px" }}>
                {output}
              </pre>
            )}

            {error && (
              <div>
                <h5 style={{ color: "red" }}>Error</h5>
                <pre>{error}</pre>

                <button className="btn btn-warning m-1" onClick={handleFixIt}>
                  Fix It (AI)
                </button>

                <button className="btn btn-info m-1" onClick={handleExplanation}>
                  Explanation
                </button>

                <button className="btn btn-secondary m-1" onClick={handleExit}>
                  Exit
                </button>
              </div>
            )}

            {explanation && (
              <pre>{explanation}</pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Monaco;