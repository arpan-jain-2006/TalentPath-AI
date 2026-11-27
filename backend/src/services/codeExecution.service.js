const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFile } = require("child_process");

const TIMEOUT_MS = 5000;
const MAX_BUFFER = 1024 * 128; // 128KB buffer

/**
 * Executes a process safely with stdin, timeout, and isolated working directory.
 */
function runProcess(cmd, args, options = {}, stdinData = "") {
    return new Promise((resolve) => {
        const startTime = Date.now();
        let proc;

        try {
            proc = execFile(cmd, args, {
                timeout: options.timeout || TIMEOUT_MS,
                maxBuffer: MAX_BUFFER,
                cwd: options.cwd || process.cwd(),
                windowsHide: true
            }, (error, stdout, stderr) => {
                const executionTimeMs = Date.now() - startTime;
                if (error) {
                    if (error.killed || error.signal === "SIGTERM") {
                        return resolve({
                            success: false,
                            error: "Time Limit Exceeded (TLE) - Execution timed out (max 5s)",
                            output: (stdout || "").trim(),
                            stderr: (stderr || "Process timed out after 5000ms").trim(),
                            executionTimeMs
                        });
                    }
                    return resolve({
                        success: false,
                        error: error.message || "Execution error",
                        output: (stdout || "").trim(),
                        stderr: (stderr || error.message || "").trim(),
                        executionTimeMs
                    });
                }
                return resolve({
                    success: true,
                    output: (stdout || "").trim(),
                    stderr: (stderr || "").trim(),
                    executionTimeMs
                });
            });

            if (stdinData && proc && proc.stdin) {
                try {
                    proc.stdin.write(stdinData);
                    proc.stdin.end();
                } catch (err) {
                    // Ignore write error if process closed early
                }
            }
        } catch (spawnErr) {
            return resolve({
                success: false,
                error: `Failed to spawn process ${cmd}: ${spawnErr.message}`,
                output: "",
                stderr: spawnErr.message || "Process spawn failure",
                executionTimeMs: 0
            });
        }
    });
}

/**
 * Normalizes language string
 */
function normalizeLang(lang) {
    const l = (lang || "").toLowerCase().trim();
    if (l === "js" || l === "javascript") return "javascript";
    if (l === "py" || l === "python" || l === "python3") return "python";
    if (l === "cpp" || l === "c++") return "cpp";
    if (l === "c") return "c";
    if (l === "java") return "java";
    return l;
}

/**
 * Execute code in an isolated directory
 */
async function executeCode({ language, code, input = "", testCases = [] }) {
    const lang = normalizeLang(language);
    
    // Create an isolated sandbox folder inside the backend project to prevent Node/Python 
    // from crawling into user home directories and throwing ERR_INVALID_PACKAGE_CONFIG
    const baseDir = path.join(process.cwd(), "backend", ".runner_sandbox");
    const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const tempDir = path.join(baseDir, runId);

    try {
        fs.mkdirSync(tempDir, { recursive: true });

        // Add dummy package.json with commonjs to completely stop Node from looking upward
        fs.writeFileSync(path.join(tempDir, "package.json"), JSON.stringify({ name: "code-sandbox", type: "commonjs" }));

        // 1. JavaScript
        if (lang === "javascript") {
            const filePath = path.join(tempDir, "solution.js");
            fs.writeFileSync(filePath, code, "utf8");
            return await runProcess("node", [filePath], { cwd: tempDir }, input);
        }

        // 2. Python
        if (lang === "python") {
            const filePath = path.join(tempDir, "solution.py");
            fs.writeFileSync(filePath, code, "utf8");
            return await runProcess("python", [filePath], { cwd: tempDir }, input);
        }

        // 3. C++
        if (lang === "cpp") {
            const srcPath = path.join(tempDir, "solution.cpp");
            const exePath = path.join(tempDir, "solution.exe");
            fs.writeFileSync(srcPath, code, "utf8");

            const compileResult = await runProcess("g++", ["-O2", srcPath, "-o", exePath], { cwd: tempDir, timeout: 8000 });
            if (!compileResult.success || !fs.existsSync(exePath)) {
                return {
                    success: false,
                    error: "Compilation Error",
                    output: "",
                    stderr: compileResult.stderr || compileResult.error || "G++ compiler failed or is not configured on this host. You can also run code in JavaScript or Python 3.",
                    executionTimeMs: compileResult.executionTimeMs
                };
            }

            return await runProcess(exePath, [], { cwd: tempDir, timeout: 5000 }, input);
        }

        // 4. C
        if (lang === "c") {
            const srcPath = path.join(tempDir, "solution.c");
            const exePath = path.join(tempDir, "solution.exe");
            fs.writeFileSync(srcPath, code, "utf8");

            const compileResult = await runProcess("gcc", ["-O2", srcPath, "-o", exePath], { cwd: tempDir, timeout: 8000 });
            if (!compileResult.success || !fs.existsSync(exePath)) {
                return {
                    success: false,
                    error: "Compilation Error",
                    output: "",
                    stderr: compileResult.stderr || compileResult.error || "GCC compiler failed or is not configured on this host. You can also run code in JavaScript or Python 3.",
                    executionTimeMs: compileResult.executionTimeMs
                };
            }

            return await runProcess(exePath, [], { cwd: tempDir, timeout: 5000 }, input);
        }

        // 5. Java
        if (lang === "java") {
            let className = "Main";
            const classMatch = code.match(/public\s+class\s+([A-Za-z0-9_]+)/);
            if (classMatch) {
                className = classMatch[1];
            } else if (!code.includes("class Main")) {
                code = `public class Main {\n${code}\n}`;
            }

            const srcPath = path.join(tempDir, `${className}.java`);
            fs.writeFileSync(srcPath, code, "utf8");

            const compileResult = await runProcess("javac", [srcPath], { cwd: tempDir, timeout: 8000 });
            if (!compileResult.success) {
                return {
                    success: false,
                    error: "Compilation Error",
                    output: "",
                    stderr: compileResult.stderr || compileResult.error || "Java compilation failed. Ensure Java Development Kit (javac) is configured.",
                    executionTimeMs: compileResult.executionTimeMs
                };
            }

            return await runProcess("java", ["-cp", tempDir, className], { cwd: tempDir, timeout: 5000 }, input);
        }

        return {
            success: false,
            error: `Unsupported language: ${language}. Supported languages: JavaScript, Python, C++, C, Java.`,
            output: "",
            stderr: "",
            executionTimeMs: 0
        };
    } catch (err) {
        return {
            success: false,
            error: err.message || "Runner internal error",
            output: "",
            stderr: err.message || "",
            executionTimeMs: 0
        };
    } finally {
        // Asynchronously clean up sandbox directory
        try {
            if (fs.existsSync(tempDir)) {
                fs.rmSync(tempDir, { recursive: true, force: true });
            }
        } catch (cleanupErr) {
            // Ignore background cleanup error
        }
    }
}

/**
 * Normalizes string output for robust comparison:
 * Handles arrays, quotes, whitespace, and CRLF vs LF.
 */
function cleanOutputForComparison(str) {
    if (typeof str !== "string") str = String(str || "");
    const trimmed = str.trim().replace(/\r\n/g, "\n");

    // Try JSON parse comparison for arrays/objects (e.g. "[0, 1]" vs "[0,1]")
    try {
        const parsed = JSON.parse(trimmed);
        return JSON.stringify(parsed);
    } catch (e) {
        // Return whitespace-compressed string
        return trimmed.replace(/\s+/g, " ");
    }
}

/**
 * Runs code against multiple test cases and evaluates results
 */
async function runTestCases({ language, code, testCases = [] }) {
    const results = [];
    let allPassed = true;
    let totalTimeMs = 0;

    for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const runRes = await executeCode({
            language,
            code,
            input: tc.input || ""
        });

        totalTimeMs += runRes.executionTimeMs || 0;

        const actualNormalized = cleanOutputForComparison(runRes.output);
        const expectedNormalized = cleanOutputForComparison(tc.expectedOutput);

        // Passed if process succeeded and output matches expected
        const passed = runRes.success && (
            actualNormalized === expectedNormalized ||
            (runRes.output || "").trim() === (tc.expectedOutput || "").trim()
        );

        if (!passed) allPassed = false;

        results.push({
            testCaseNumber: i + 1,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            actualOutput: runRes.output,
            stderr: runRes.stderr || runRes.error || "",
            passed,
            executionTimeMs: runRes.executionTimeMs
        });
    }

    return {
        allPassed,
        results,
        totalTimeMs
    };
}

module.exports = {
    executeCode,
    runTestCases
};
