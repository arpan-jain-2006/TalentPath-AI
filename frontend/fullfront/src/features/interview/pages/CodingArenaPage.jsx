import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useInterview } from "../hooks/useInterview";
import "../style/codingArena.scss";

const DEFAULT_DSA = [
  {
    title: "Two Sum (Target Pair Indices)",
    difficulty: "Easy",
    timeLimitMinutes: 15,
    problemStatement: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.",
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists."
    ],
    hints: [
      "A brute force approach would search all pairs in O(N^2) time. Can we do it in linear time O(N)?",
      "Use a hash map to store each visited number and its index. As you iterate, check if (target - num) is in your map.",
      "Time Complexity: O(N), Space Complexity: O(N)."
    ],
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0, 1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]."
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1, 2]",
        explanation: "Because nums[1] + nums[2] == 6, we return [1, 2]."
      }
    ],
    starterCode: {
      javascript: `// Two Sum Solution
function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}

// Sample Driver Run
const nums = [2, 7, 11, 15];
const target = 9;
console.log(JSON.stringify(twoSum(nums, target)));`,
      python: `# Two Sum Solution
def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

# Sample Driver Run
nums = [2, 7, 11, 15]
target = 9
print(twoSum(nums, target))`,
      java: `import java.util.*;

public class Main {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[0];
    }

    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15};
        int target = 9;
        int[] result = twoSum(nums, target);
        System.out.println(Arrays.toString(result));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>

std::vector<int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> map;
    for (int i = 0; i < (int)nums.size(); ++i) {
        int complement = target - nums[i];
        if (map.find(complement) != map.end()) {
            return {map[complement], i};
        }
        map[nums[i]] = i;
    }
    return {};
}

int main() {
    std::vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    std::vector<int> res = twoSum(nums, target);
    std::cout << "[" << res[0] << ", " << res[1] << "]" << std::endl;
    return 0;
}`,
      c: `#include <stdio.h>
#include <stdlib.h>

int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    int* result = (int*)malloc(2 * sizeof(int));
    *returnSize = 2;
    for (int i = 0; i < numsSize; i++) {
        for (int j = i + 1; j < numsSize; j++) {
            if (nums[i] + nums[j] == target) {
                result[0] = i;
                result[1] = j;
                return result;
            }
        }
    }
    *returnSize = 0;
    return result;
}

int main() {
    int nums[] = {2, 7, 11, 15};
    int returnSize;
    int* res = twoSum(nums, 4, 9, &returnSize);
    printf("[%d, %d]\\n", res[0], res[1]);
    free(res);
    return 0;
}`
    },
    testCases: [
      { input: "nums = [2,7,11,15], target = 9", expectedOutput: "[0, 1]" },
      { input: "nums = [3,2,4], target = 6", expectedOutput: "[1, 2]" }
    ]
  },
  {
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    timeLimitMinutes: 30,
    problemStatement: "Given a string `s`, find the length of the longest substring without repeating characters.\n\nA substring is a contiguous non-empty sequence of characters within a string.",
    constraints: [
      "0 <= s.length <= 5 * 10^4",
      "`s` consists of English letters, digits, symbols and spaces."
    ],
    hints: [
      "Use the sliding window technique with two pointers (left and right).",
      "Store the most recent index of each character in a hash map. When a duplicate is encountered inside the current window, move the left pointer past it.",
      "Time Complexity: O(N), Space Complexity: O(min(m, n))."
    ],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The answer is "abc", with the length of 3.'
      },
      {
        input: 's = "bbbbb"',
        output: "1",
        explanation: 'The answer is "b", with the length of 1.'
      }
    ],
    starterCode: {
      javascript: `// Longest Substring Without Repeating Characters
function lengthOfLongestSubstring(s) {
    let maxLength = 0;
    let left = 0;
    const charMap = new Map();

    for (let right = 0; right < s.length; right++) {
        const char = s[right];
        if (charMap.has(char) && charMap.get(char) >= left) {
            left = charMap.get(char) + 1;
        }
        charMap.set(char, right);
        maxLength = Math.max(maxLength, right - left + 1);
    }

    return maxLength;
}

// Sample Driver Run
console.log(lengthOfLongestSubstring("abcabcbb"));`,
      python: `# Longest Substring Without Repeating Characters
def lengthOfLongestSubstring(s: str) -> int:
    char_map = {}
    max_len = 0
    left = 0

    for right, char in enumerate(s):
        if char in char_map and char_map[char] >= left:
            left = char_map[char] + 1
        char_map[char] = right
        max_len = max(max_len, right - left + 1)

    return max_len

# Sample Driver Run
print(lengthOfLongestSubstring("abcabcbb"))`,
      java: `import java.util.*;

public class Main {
    public static int lengthOfLongestSubstring(String s) {
        int maxLen = 0, left = 0;
        Map<Character, Integer> map = new HashMap<>();

        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (map.containsKey(c) && map.get(c) >= left) {
                left = map.get(c) + 1;
            }
            map.put(c, right);
            maxLen = Math.max(maxLen, right - left + 1);
        }

        return maxLen;
    }

    public static void main(String[] args) {
        System.out.println(lengthOfLongestSubstring("abcabcbb"));
    }
}`,
      cpp: `#include <iostream>
#include <string>
#include <unordered_map>
#include <algorithm>

int lengthOfLongestSubstring(const std::string& s) {
    std::unordered_map<char, int> map;
    int maxLen = 0, left = 0;

    for (int right = 0; right < (int)s.length(); ++right) {
        char c = s[right];
        if (map.find(c) != map.end() && map[c] >= left) {
            left = map[c] + 1;
        }
        map[c] = right;
        maxLen = std::max(maxLen, right - left + 1);
    }

    return maxLen;
}

int main() {
    std::cout << lengthOfLongestSubstring("abcabcbb") << std::endl;
    return 0;
}`,
      c: `#include <stdio.h>
#include <string.h>

int lengthOfLongestSubstring(char* s) {
    int maxLen = 0, left = 0;
    int lastPos[256];
    memset(lastPos, -1, sizeof(lastPos));

    for (int right = 0; s[right] != '\\0'; right++) {
        unsigned char c = (unsigned char)s[right];
        if (lastPos[c] >= left) {
            left = lastPos[c] + 1;
        }
        lastPos[c] = right;
        int currentLen = right - left + 1;
        if (currentLen > maxLen) maxLen = currentLen;
    }

    return maxLen;
}

int main() {
    printf("%d\\n", lengthOfLongestSubstring("abcabcbb"));
    return 0;
}`
    },
    testCases: [
      { input: 's = "abcabcbb"', expectedOutput: "3" },
      { input: 's = "bbbbb"', expectedOutput: "1" }
    ]
  }
];

const LANGUAGES = [
  { id: "javascript", label: "JavaScript", version: "Node v26", icon: "🟡" },
  { id: "python", label: "Python 3", version: "v3.11", icon: "🐍" },
  { id: "cpp", label: "C++", version: "g++ 17", icon: "⚡" },
  { id: "java", label: "Java", version: "OpenJDK 21", icon: "☕" },
  { id: "c", label: "C", version: "GCC 11", icon: "⚙️" }
];

const THEMES = [
  { id: "vscode-dark", label: "VS Code Dark+" },
  { id: "one-dark", label: "One Dark Pro" },
  { id: "monokai", label: "Monokai" },
  { id: "cyberpunk", label: "Cyberpunk" }
];

export const CodingArenaPage = () => {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const { report: rawReport, getReportById, executeCodeSnippet } = useInterview();

  const storageKey = `oa_state_${interviewId || "default"}`;

  const [persistedData, setPersistedData] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return null;
  });

  const isDsaUnlocked = Boolean(persistedData?.dsaUnlocked);

  // Fetch report if not present
  useEffect(() => {
    if (interviewId && !rawReport) {
      getReportById(interviewId).catch((err) => {
        console.error("Failed to load interview report:", err);
      });
    }
  }, [interviewId, rawReport]);

  const report = rawReport?.interviewReport || rawReport;
  const dsaQuestions = (report?.assessment?.dsaQuestions && report.assessment.dsaQuestions.length > 0)
    ? report.assessment.dsaQuestions
    : DEFAULT_DSA;

  const [selectedDsaIndex, setSelectedDsaIndex] = useState(0);
  const [selectedLang, setSelectedLang] = useState("javascript");
  const [editorTheme, setEditorTheme] = useState("vscode-dark");
  const [fontSize, setFontSize] = useState(14);

  // Solved state
  const [problemSolvedStatus, setProblemSolvedStatus] = useState(() => persistedData?.problemSolved || {});
  const [userCodes, setUserCodes] = useState(() => persistedData?.userCodes || {});
  const [submissionHistory, setSubmissionHistory] = useState(() => persistedData?.submissionHistory || []);

  // Left pane tab: "problem" | "hints" | "submissions"
  const [activeLeftTab, setActiveLeftTab] = useState("problem");

  // Mobile layout switch: "problem" | "editor" | "console"
  const [mobileViewTab, setMobileViewTab] = useState("problem");

  // Console states
  const [activeConsoleTab, setActiveConsoleTab] = useState("testcases");
  const [activeTestCaseIndex, setActiveTestCaseIndex] = useState(0);
  const [customInput, setCustomInput] = useState("");
  const [useCustomInput, setUseCustomInput] = useState(false);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);
  const [executionOutput, setExecutionOutput] = useState(null);
  const [lastSubmissionAccepted, setLastSubmissionAccepted] = useState(false);

  // Problem Timer
  const activeProblem = dsaQuestions[selectedDsaIndex] || dsaQuestions[0];
  const initialSeconds = (activeProblem?.timeLimitMinutes || (selectedDsaIndex === 0 ? 15 : 30)) * 60;
  const [timerSeconds, setTimerSeconds] = useState(initialSeconds);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef(null);

  const editorTextareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  // Current code key
  const currentCodeKey = `${selectedDsaIndex}_${selectedLang}`;
  const currentCode = userCodes[currentCodeKey] ?? (activeProblem?.starterCode?.[selectedLang] || "// Write your solution here...\n");

  const saveStateToStorage = (updates) => {
    try {
      const existing = {
        dsaUnlocked: isDsaUnlocked,
        problemSolved: problemSolvedStatus,
        userCodes,
        submissionHistory,
        ...updates
      };
      localStorage.setItem(storageKey, JSON.stringify(existing));
    } catch (e) {
      // ignore
    }
  };

  // Sync starter code
  useEffect(() => {
    if (userCodes[currentCodeKey] === undefined) {
      const defaultCode = activeProblem?.starterCode?.[selectedLang] || "// Write your code here...";
      setUserCodes((prev) => ({ ...prev, [currentCodeKey]: defaultCode }));
    }
  }, [selectedDsaIndex, selectedLang, activeProblem]);

  // Reset timer on problem change
  useEffect(() => {
    const mins = activeProblem?.timeLimitMinutes || (selectedDsaIndex === 0 ? 15 : 30);
    setTimerSeconds(mins * 60);
    setIsTimerRunning(false);
    setExecutionOutput(null);
    setLastSubmissionAccepted(false);
  }, [selectedDsaIndex, activeProblem]);

  // Timer loop
  useEffect(() => {
    if (!isTimerRunning) return;

    timerRef.current = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isTimerRunning]);

  // Sync line numbers scroll
  const handleEditorScroll = () => {
    if (editorTextareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = editorTextareaRef.current.scrollTop;
    }
  };

  const handleCodeChange = (newCode) => {
    setUserCodes((prev) => {
      const updated = { ...prev, [currentCodeKey]: newCode };
      saveStateToStorage({ userCodes: updated });
      return updated;
    });
  };

  // ── Smart Auto-Indentation, Brackets & Shortcuts ──
  const handleEditorKeyDown = (e) => {
    const textarea = editorTextareaRef.current;
    if (!textarea) return;

    const value = currentCode;
    const selStart = textarea.selectionStart;
    const selEnd = textarea.selectionEnd;

    // 1. Tab key: Indent 4 spaces (or unindent on Shift+Tab)
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf("\n", selStart - 1) + 1;
        const linePrefix = value.substring(lineStart, selStart);
        const matchSpaces = linePrefix.match(/^ {1,4}/);
        if (matchSpaces) {
          const count = matchSpaces[0].length;
          const updated = value.substring(0, lineStart) + value.substring(lineStart + count);
          handleCodeChange(updated);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = Math.max(lineStart, selStart - count);
          }, 0);
        }
      } else {
        const spaces = "    ";
        const updatedCode = value.substring(0, selStart) + spaces + value.substring(selEnd);
        handleCodeChange(updatedCode);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = selStart + spaces.length;
        }, 0);
      }
      return;
    }

    // 2. Enter key: Smart Auto-Indentation & Open Bracket Matching
    if (e.key === "Enter") {
      e.preventDefault();

      const lineStart = value.lastIndexOf("\n", selStart - 1) + 1;
      const currentLine = value.substring(lineStart, selStart);

      // Match current leading whitespace
      const matchIndent = currentLine.match(/^[ \t]*/);
      const currentIndent = matchIndent ? matchIndent[0] : "";

      // Check if current line opens a block: ends with '{', '[', '(', ':'
      const trimmedBefore = currentLine.trimEnd();
      const opensBlock = /[{[(:]$/.test(trimmedBefore);
      const extraIndent = opensBlock ? "    " : "";

      // Check if next char right after cursor is closing bracket
      const nextChar = value.charAt(selStart);
      const hasClosing = nextChar === "}" || nextChar === "]" || nextChar === ")";

      if (opensBlock && hasClosing) {
        const insertText = "\n" + currentIndent + extraIndent + "\n" + currentIndent;
        const updated = value.substring(0, selStart) + insertText + value.substring(selEnd);
        handleCodeChange(updated);
        setTimeout(() => {
          const newPos = selStart + 1 + currentIndent.length + extraIndent.length;
          textarea.selectionStart = textarea.selectionEnd = newPos;
        }, 0);
      } else {
        const insertText = "\n" + currentIndent + extraIndent;
        const updated = value.substring(0, selStart) + insertText + value.substring(selEnd);
        handleCodeChange(updated);
        setTimeout(() => {
          const newPos = selStart + insertText.length;
          textarea.selectionStart = textarea.selectionEnd = newPos;
        }, 0);
      }
      return;
    }

    // 3. Auto-Closing Pairs: { } ( ) [ ] " " ' ' ` `
    const bracketPairs = {
      "{": "}",
      "(": ")",
      "[": "]",
      '"': '"',
      "'": "'",
      "`": "`"
    };

    if (bracketPairs[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (['"', "'", "`", "}", ")", "]"].includes(e.key) && value.charAt(selStart) === e.key) {
        e.preventDefault();
        textarea.selectionStart = textarea.selectionEnd = selStart + 1;
        return;
      }

      e.preventDefault();
      const closeChar = bracketPairs[e.key];
      const selected = value.substring(selStart, selEnd);
      const updated = value.substring(0, selStart) + e.key + selected + closeChar + value.substring(selEnd);
      handleCodeChange(updated);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selStart + 1;
      }, 0);
      return;
    }

    // 4. Overtype Closing Characters: }, ), ]
    if (["}", ")", "]"].includes(e.key) && value.charAt(selStart) === e.key) {
      e.preventDefault();
      textarea.selectionStart = textarea.selectionEnd = selStart + 1;
      return;
    }

    // 5. Smart Backspace: Delete pair or 4 spaces
    if (e.key === "Backspace" && selStart === selEnd && selStart > 0) {
      const prevChar = value.charAt(selStart - 1);
      const nextChar = value.charAt(selStart);

      if (
        (prevChar === "{" && nextChar === "}") ||
        (prevChar === "(" && nextChar === ")") ||
        (prevChar === "[" && nextChar === "]") ||
        (prevChar === '"' && nextChar === '"') ||
        (prevChar === "'" && nextChar === "'") ||
        (prevChar === "`" && nextChar === "`")
      ) {
        e.preventDefault();
        const updated = value.substring(0, selStart - 1) + value.substring(selStart + 1);
        handleCodeChange(updated);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = selStart - 1;
        }, 0);
        return;
      }

      if (selStart >= 4) {
        const lineStart = value.lastIndexOf("\n", selStart - 1) + 1;
        const lineBeforeCursor = value.substring(lineStart, selStart);
        if (/^ +$/.test(lineBeforeCursor) && lineBeforeCursor.length % 4 === 0) {
          e.preventDefault();
          const updated = value.substring(0, selStart - 4) + value.substring(selStart);
          handleCodeChange(updated);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = selStart - 4;
          }, 0);
          return;
        }
      }
    }

    // 6. Ctrl+Enter or Cmd+Enter: Run Code shortcut
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleRunCode(false);
    }
  };

  // ── Explicit 1-Click Paste for Mobile & Desktop ──
  const handlePasteCode = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        const textarea = editorTextareaRef.current;
        if (textarea) {
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          const updated = currentCode.substring(0, start) + text + currentCode.substring(end);
          handleCodeChange(updated);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = start + text.length;
            textarea.focus();
          }, 0);
        } else {
          handleCodeChange(text);
        }
      }
    } catch (err) {
      const fallback = window.prompt("Paste your code here:");
      if (fallback !== null) {
        handleCodeChange(fallback);
      }
    }
  };

  const handleResetBoilerplate = () => {
    const confirmed = window.confirm("Reset editor to original boilerplate template?");
    if (confirmed) {
      const defaultCode = activeProblem?.starterCode?.[selectedLang] || "// Write your code here...";
      handleCodeChange(defaultCode);
      setExecutionOutput(null);
      setLastSubmissionAccepted(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentCode);
    alert("Code copied to clipboard!");
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(Math.max(0, totalSeconds) / 60);
    const secs = Math.max(0, totalSeconds) % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleRunCode = async (isSubmit = false) => {
    if (isRunningCode || isSubmittingCode) return;

    try {
      if (isSubmit) {
        setIsSubmittingCode(true);
      } else {
        setIsRunningCode(true);
      }

      setLastSubmissionAccepted(false);
      setActiveConsoleTab("results");

      if (window.innerWidth <= 900) {
        setMobileViewTab("console");
      }

      const payload = {
        language: selectedLang,
        code: currentCode
      };

      if (useCustomInput && !isSubmit) {
        payload.input = customInput;
      } else {
        payload.testCases = activeProblem?.testCases || [];
      }

      const res = await executeCodeSnippet(payload);
      setExecutionOutput(res);

      if (isSubmit) {
        const passedAll = Boolean(res.allPassed);
        setLastSubmissionAccepted(passedAll);

        const newSubmission = {
          problemIndex: selectedDsaIndex,
          problemTitle: activeProblem?.title,
          language: selectedLang,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
          passed: passedAll,
          runtimeMs: res.totalTimeMs || res.executionTimeMs || 0,
          passCount: res.results ? `${res.results.filter(r => r.passed).length}/${res.results.length}` : (passedAll ? "1/1" : "0/1")
        };

        const updatedHistory = [newSubmission, ...submissionHistory.slice(0, 9)];
        setSubmissionHistory(updatedHistory);

        if (passedAll) {
          const updatedSolved = { ...problemSolvedStatus, [selectedDsaIndex]: true };
          setProblemSolvedStatus(updatedSolved);
          saveStateToStorage({ problemSolved: updatedSolved, submissionHistory: updatedHistory });
        } else {
          saveStateToStorage({ submissionHistory: updatedHistory });
        }
      }
    } catch (err) {
      console.error("Execution error:", err);
      setExecutionOutput({
        success: false,
        stderr: err.response?.data?.message || err.message || "Failed to execute code."
      });
    } finally {
      setIsRunningCode(false);
      setIsSubmittingCode(false);
    }
  };

  const lineCount = Math.max(1, (currentCode.match(/\n/g) || []).length + 1);

  // If candidate hasn't unlocked DSA, show lock screen
  if (!isDsaUnlocked) {
    return (
      <div className="coding-page-locked-wrapper">
        <div className="locked-card">
          <div className="lock-emblem">🔒</div>
          <h2>Live Coding Arena is Locked</h2>
          <p>
            Candidate must take and submit <strong>Round 1: Technical MCQs</strong> on the strategy dashboard
            before accessing the 2 DSA Live Coding Problems.
          </p>
          <div className="locked-actions">
            <Link to={`/interview/${interviewId}`} className="return-btn">
              ← Return to Round 1 (MCQ Assessment)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fullscreen-coding-page">
      {/* ── Top Professional IDE Navbar ── */}
      <header className="coding-navbar">
        <div className="navbar-left">
          <Link to={`/interview/${interviewId}`} className="exit-btn" title="Exit to strategy dashboard">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>Dashboard</span>
          </Link>

          <div className="divider"></div>

          <div className="problem-pills-row">
            {dsaQuestions.map((prob, idx) => {
              const isSolved = problemSolvedStatus[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  className={`prob-pill ${selectedDsaIndex === idx ? "active" : ""}`}
                  onClick={() => setSelectedDsaIndex(idx)}
                >
                  <span className={`dot ${isSolved ? "solved" : prob.difficulty?.toLowerCase()}`}></span>
                  <span className="p-title">{idx + 1}. {prob.title || `Problem ${idx + 1}`}</span>
                  <span className={`diff ${prob.difficulty?.toLowerCase()}`}>{prob.difficulty}</span>
                  {isSolved && <span className="solved-tag">✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="navbar-right">
          {/* Problem Timer */}
          <div className="timer-badge">
            <span className="icon">⏳</span>
            <span className={`digits ${timerSeconds <= 180 ? "urgent" : ""}`}>
              {formatTime(timerSeconds)}
            </span>
            <button
              type="button"
              className={`t-btn ${isTimerRunning ? "active" : ""}`}
              onClick={() => setIsTimerRunning(!isTimerRunning)}
            >
              {isTimerRunning ? "⏸" : "▶"}
            </button>
          </div>

          <div className="divider"></div>

          {/* Language Selector */}
          <select
            className="ide-select"
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.icon} {l.label} ({l.version})
              </option>
            ))}
          </select>

          {/* Theme Selector */}
          <select
            className="ide-select theme-select"
            value={editorTheme}
            onChange={(e) => setEditorTheme(e.target.value)}
          >
            {THEMES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>

          {/* Run & Submit Actions */}
          <button
            type="button"
            className="run-action-btn"
            onClick={() => handleRunCode(false)}
            disabled={isRunningCode || isSubmittingCode}
          >
            {isRunningCode ? (
              <span className="loader-mini"></span>
            ) : (
              <span>▶ Run</span>
            )}
          </button>

          <button
            type="button"
            className="submit-action-btn"
            onClick={() => handleRunCode(true)}
            disabled={isRunningCode || isSubmittingCode}
          >
            {isSubmittingCode ? (
              <span className="loader-mini"></span>
            ) : (
              <span>✓ Submit</span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Switcher (< 900px) */}
      <div className="mobile-ide-tabs">
        <button
          type="button"
          className={`tab-btn ${mobileViewTab === "problem" ? "active" : ""}`}
          onClick={() => setMobileViewTab("problem")}
        >
          📄 Problem
        </button>
        <button
          type="button"
          className={`tab-btn ${mobileViewTab === "editor" ? "active" : ""}`}
          onClick={() => setMobileViewTab("editor")}
        >
          💻 Editor
        </button>
        <button
          type="button"
          className={`tab-btn ${mobileViewTab === "console" ? "active" : ""}`}
          onClick={() => setMobileViewTab("console")}
        >
          🧪 Console {executionOutput && "•"}
        </button>
      </div>

      {/* ── Main Dual-Pane Workspace ── */}
      <main className={`coding-workspace-grid ${mobileViewTab ? `view-${mobileViewTab}` : ""}`}>
        {/* Left Column: Problem Explorer */}
        <section className="left-problem-pane">
          <div className="pane-tab-header">
            <button
              type="button"
              className={`pane-tab ${activeLeftTab === "problem" ? "active" : ""}`}
              onClick={() => setActiveLeftTab("problem")}
            >
              Description
            </button>
            <button
              type="button"
              className={`pane-tab ${activeLeftTab === "hints" ? "active" : ""}`}
              onClick={() => setActiveLeftTab("hints")}
            >
              Hints &amp; Complexity
            </button>
            <button
              type="button"
              className={`pane-tab ${activeLeftTab === "submissions" ? "active" : ""}`}
              onClick={() => setActiveLeftTab("submissions")}
            >
              Submissions ({submissionHistory.filter(s => s.problemIndex === selectedDsaIndex).length})
            </button>
          </div>

          <div className="pane-content-scroll">
            {activeLeftTab === "problem" && (
              <div className="problem-desc-content">
                <div className="desc-hero">
                  <h2>{activeProblem?.title}</h2>
                  <div className="badge-row">
                    <span className={`diff-tag ${activeProblem?.difficulty?.toLowerCase()}`}>
                      {activeProblem?.difficulty}
                    </span>
                    <span className="time-tag">⏱️ {activeProblem?.timeLimitMinutes || 15} mins</span>
                    {problemSolvedStatus[selectedDsaIndex] && (
                      <span className="accepted-tag">✓ Solved</span>
                    )}
                  </div>
                </div>

                <div className="problem-text">
                  <p>{activeProblem?.problemStatement}</p>
                </div>

                <div className="samples-box">
                  <h3>Example Test Cases</h3>
                  {activeProblem?.examples?.map((ex, exIdx) => (
                    <div key={exIdx} className="sample-card">
                      <div className="sample-card-head">
                        <span>Example {exIdx + 1}:</span>
                        <button
                          type="button"
                          className="copy-sample"
                          onClick={() => {
                            navigator.clipboard.writeText(ex.input);
                            alert("Sample input copied!");
                          }}
                        >
                          Copy
                        </button>
                      </div>
                      <div className="sample-row">
                        <strong>Input:</strong> <code>{ex.input}</code>
                      </div>
                      <div className="sample-row">
                        <strong>Output:</strong> <code>{ex.output}</code>
                      </div>
                      {ex.explanation && (
                        <div className="sample-row expl">
                          <strong>Explanation:</strong> <span>{ex.explanation}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {activeProblem?.constraints && activeProblem.constraints.length > 0 && (
                  <div className="constraints-box">
                    <h3>Constraints</h3>
                    <ul>
                      {activeProblem.constraints.map((c, cIdx) => (
                        <li key={cIdx}><code>{c}</code></li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {activeLeftTab === "hints" && (
              <div className="hints-content">
                <h3>Algorithmic Strategy &amp; Intuition</h3>
                {activeProblem?.hints && activeProblem.hints.length > 0 ? (
                  <div className="hints-cards">
                    {activeProblem.hints.map((hint, hIdx) => (
                      <div key={hIdx} className="hint-card">
                        <span className="hint-pill">Hint {hIdx + 1}</span>
                        <p>{hint}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-hints">No custom hints available for this problem.</p>
                )}
              </div>
            )}

            {activeLeftTab === "submissions" && (
              <div className="submissions-content">
                <h3>Your Submissions</h3>
                {submissionHistory.filter(s => s.problemIndex === selectedDsaIndex).length > 0 ? (
                  <table className="submissions-table">
                    <thead>
                      <tr>
                        <th>Status</th>
                        <th>Lang</th>
                        <th>Runtime</th>
                        <th>Pass Rate</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissionHistory
                        .filter(s => s.problemIndex === selectedDsaIndex)
                        .map((s, sIdx) => (
                          <tr key={sIdx}>
                            <td>
                              <span className={`status-badge ${s.passed ? "passed" : "failed"}`}>
                                {s.passed ? "✓ Accepted" : "✕ Wrong Answer"}
                              </span>
                            </td>
                            <td>{s.language}</td>
                            <td>{s.runtimeMs} ms</td>
                            <td>{s.passCount}</td>
                            <td>{s.timestamp}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="no-subs">No submissions recorded yet. Click <strong>"Submit"</strong> to run against all test cases.</p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Code Editor & Test Console */}
        <section className="right-editor-pane">
          {/* Sub Toolbar */}
          <div className="editor-sub-toolbar">
            <div className="left-tools">
              <span className="lang-label">{selectedLang.toUpperCase()}</span>
              <div className="font-controls">
                <button type="button" onClick={() => setFontSize(s => Math.max(12, s - 1))}>A-</button>
                <span>{fontSize}px</span>
                <button type="button" onClick={() => setFontSize(s => Math.min(20, s + 1))}>A+</button>
              </div>
            </div>

            <div className="right-tools">
              <button type="button" onClick={handlePasteCode} title="Paste code from clipboard">📥 Paste</button>
              <button type="button" onClick={handleResetBoilerplate} title="Reset to boilerplate">↺ Reset</button>
              <button type="button" onClick={handleCopyCode} title="Copy code">📋 Copy</button>
            </div>
          </div>

          {/* Editor Workspace */}
          <div className={`editor-area-wrap theme-${editorTheme}`} style={{ fontSize: `${fontSize}px` }}>
            <div className="line-gutter" ref={lineNumbersRef}>
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i} className="line">{i + 1}</div>
              ))}
            </div>

            <textarea
              ref={editorTextareaRef}
              className="code-textarea"
              value={currentCode}
              onChange={(e) => handleCodeChange(e.target.value)}
              onKeyDown={handleEditorKeyDown}
              onScroll={handleEditorScroll}
              placeholder={`// Write your ${selectedLang} code here...`}
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
            />
          </div>

          {/* Console / Testbench */}
          <div className="ide-console-dock">
            <div className="console-dock-header">
              <div className="tabs">
                <button
                  type="button"
                  className={`c-tab ${activeConsoleTab === "testcases" ? "active" : ""}`}
                  onClick={() => setActiveConsoleTab("testcases")}
                >
                  🧪 Test Cases
                </button>
                <button
                  type="button"
                  className={`c-tab ${activeConsoleTab === "results" ? "active" : ""}`}
                  onClick={() => setActiveConsoleTab("results")}
                >
                  📊 Test Results
                  {executionOutput && (
                    <span className={`dot ${executionOutput.allPassed ? "passed" : "failed"}`}></span>
                  )}
                </button>
                <button
                  type="button"
                  className={`c-tab ${activeConsoleTab === "terminal" ? "active" : ""}`}
                  onClick={() => setActiveConsoleTab("terminal")}
                >
                  💻 Terminal Logs
                </button>
              </div>

              {executionOutput && (
                <div className="exec-time">
                  ⏱️ {executionOutput.executionTimeMs || executionOutput.totalTimeMs || 0} ms
                </div>
              )}
            </div>

            <div className="console-dock-body">
              {/* Tab 1: Test Cases */}
              {activeConsoleTab === "testcases" && (
                <div className="testcases-panel">
                  <div className="tc-pills-row">
                    {(activeProblem?.testCases || []).map((_, tcIdx) => (
                      <button
                        key={tcIdx}
                        type="button"
                        className={`tc-pill ${activeTestCaseIndex === tcIdx && !useCustomInput ? "active" : ""}`}
                        onClick={() => {
                          setActiveTestCaseIndex(tcIdx);
                          setUseCustomInput(false);
                        }}
                      >
                        Case {tcIdx + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`tc-pill custom ${useCustomInput ? "active" : ""}`}
                      onClick={() => setUseCustomInput(true)}
                    >
                      ✎ Custom Stdin
                    </button>
                  </div>

                  {useCustomInput ? (
                    <div className="custom-stdin-block">
                      <label>Custom Stdin Arguments:</label>
                      <textarea
                        rows={3}
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        placeholder="Type custom arguments..."
                      />
                    </div>
                  ) : (
                    <div className="tc-preview-block">
                      <div className="tc-row">
                        <span className="lbl">Input:</span>
                        <pre>{activeProblem?.testCases?.[activeTestCaseIndex]?.input || "None"}</pre>
                      </div>
                      <div className="tc-row">
                        <span className="lbl">Expected Output:</span>
                        <pre>{activeProblem?.testCases?.[activeTestCaseIndex]?.expectedOutput || "None"}</pre>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Test Results */}
              {activeConsoleTab === "results" && (
                <div className="results-panel">
                  {isRunningCode || isSubmittingCode ? (
                    <div className="running-state">
                      <div className="spin-ring"></div>
                      <p>
                        {isSubmittingCode
                          ? `Verifying solution across ${selectedLang} suite...`
                          : `Executing test cases in ${selectedLang}...`}
                      </p>
                    </div>
                  ) : executionOutput ? (
                    <div className="results-data">
                      {lastSubmissionAccepted && (
                        <div className="accepted-card">
                          <span className="trophy">🎉</span>
                          <div>
                            <strong>ACCEPTED! Solution verified successfully!</strong>
                            <p>All verification test cases passed with zero errors.</p>
                          </div>
                        </div>
                      )}

                      {executionOutput.results ? (
                        <div className="results-list">
                          {executionOutput.results.map((r, rIdx) => (
                            <div key={rIdx} className={`result-item ${r.passed ? "passed" : "failed"}`}>
                              <div className="item-head">
                                <span className={`status-pill ${r.passed ? "passed" : "failed"}`}>
                                  {r.passed ? "✓ Passed" : "✕ Failed"}
                                </span>
                                <span className="title">Test Case {r.testCaseNumber}</span>
                                <span className="time">{r.executionTimeMs} ms</span>
                              </div>

                              <div className="item-grid">
                                <div>
                                  <span className="k">Input:</span>
                                  <pre>{r.input || "<empty>"}</pre>
                                </div>
                                <div>
                                  <span className="k">Expected:</span>
                                  <pre>{r.expectedOutput}</pre>
                                </div>
                                <div>
                                  <span className="k">Your Output:</span>
                                  <pre>{r.actualOutput || "<no output>"}</pre>
                                </div>
                                {r.stderr && (
                                  <div className="err-row">
                                    <span className="k">Error:</span>
                                    <pre>{r.stderr}</pre>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="single-out">
                          <pre>{executionOutput.output || executionOutput.stderr || "No stdout captured."}</pre>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="empty-prompt">
                      Press <strong>"Run"</strong> (Ctrl+Enter) to evaluate sample test cases.
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Terminal */}
              {activeConsoleTab === "terminal" && (
                <div className="terminal-panel">
                  {executionOutput ? (
                    <pre className="terminal-text">
                      {executionOutput.stderr ? (
                        <span className="err">{executionOutput.stderr}</span>
                      ) : (
                        <span className="ok">{executionOutput.output || "Execution completed with 0 errors."}</span>
                      )}
                    </pre>
                  ) : (
                    <div className="terminal-empty">
                      <code>$ Sandbox idle. Click "Run" to trigger compile and execution.</code>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default CodingArenaPage;
