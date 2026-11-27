import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useInterview } from "../hooks/useInterview";
import "../style/assessment.scss";

// ── Default Fallback Data for backwards compatibility ──
const DEFAULT_MCQS = [
  {
    question: "In the JavaScript Event Loop, which queue takes highest priority immediately after the synchronous execution stack finishes?",
    options: [
      "Macrotask Queue (setTimeout, setInterval)",
      "Microtask Queue (Promises, queueMicrotask, process.nextTick)",
      "RequestAnimationFrame callback queue",
      "Network I/O polling queue"
    ],
    correctIndex: 1,
    explanation: "The microtask queue (Promise callbacks, queueMicrotask) has higher priority than the macrotask queue. The event loop exhausts all pending microtasks before processing the next macrotask.",
    category: "JavaScript Core"
  },
  {
    question: "What is the primary difference between 'useMemo' and 'useCallback' in React?",
    options: [
      "'useMemo' caches a function definition, whereas 'useCallback' caches a computed value",
      "'useMemo' caches the return value of an expensive calculation, whereas 'useCallback' caches a function reference between renders",
      "'useMemo' is used only for server components, while 'useCallback' is client-only",
      "There is no difference; they are aliases for the same internal hook"
    ],
    correctIndex: 1,
    explanation: "useMemo caches the result of running an expensive computation. useCallback caches the function definition itself across renders, preventing unneeded child re-renders.",
    category: "React Framework"
  },
  {
    question: "In MongoDB, which compound indexing sequence is recommended by the ESR rule?",
    options: [
      "Equality first, then Range, then Sort",
      "Equality first, then Sort, then Range",
      "Sort first, then Equality, then Range",
      "Range first, then Sort, then Equality"
    ],
    correctIndex: 1,
    explanation: "The ESR (Equality, Sort, Range) rule states index keys should be structured: 1) Equality fields (exact match), 2) Sort fields (order direction), and 3) Range fields (inequality operators like $gt, $lt).",
    category: "Database Engineering"
  },
  {
    question: "When a browser sends an HTTP OPTIONS request before a cross-origin POST request with custom headers, what is this called?",
    options: [
      "HTTP Keep-Alive Handshake",
      "CORS Preflight Request",
      "TLS Session Negotiation",
      "WebSocket Upgrade Ping"
    ],
    correctIndex: 1,
    explanation: "Browsers automatically dispatch a CORS Preflight OPTIONS request to verify whether the target origin permits the request headers and methods before executing the actual payload.",
    category: "Web Security & Protocols"
  },
  {
    question: "What is the lookup time complexity of an element in an unsorted array versus a balanced Binary Search Tree (AVL / Red-Black)?",
    options: [
      "Unsorted Array: O(1); Balanced BST: O(N)",
      "Unsorted Array: O(N); Balanced BST: O(log N)",
      "Unsorted Array: O(log N); Balanced BST: O(1)",
      "Unsorted Array: O(N^2); Balanced BST: O(N)"
    ],
    correctIndex: 1,
    explanation: "Searching an unsorted array takes linear O(N) worst-case time. In a balanced BST, each branch decision halves the search tree, giving logarithmic O(log N) lookup.",
    category: "Data Structures & Algorithms"
  },
  {
    question: "Which of the following commonly triggers a memory leak in single-page React applications?",
    options: [
      "Using const and let inside functions",
      "Uncleared setInterval timers or unremoved global window event listeners on component unmount",
      "Using CSS Flexbox instead of CSS Grid",
      "Passing props between parent and child components"
    ],
    correctIndex: 1,
    explanation: "Uncleared intervals and unremoved window/document listeners hold closures to component state, preventing the browser garbage collector from reclaiming memory when components unmount.",
    category: "Performance & Profiling"
  },
  {
    question: "What is the primary benefit of HTTP/2 multiplexing compared to HTTP/1.1?",
    options: [
      "It replaces JSON with XML data",
      "It allows multiple concurrent bidirectional request/response streams over a single TCP connection, eliminating head-of-line blocking at the HTTP layer",
      "It automatically converts images to WebP format",
      "It bypasses TLS encryption for faster transfers"
    ],
    correctIndex: 1,
    explanation: "HTTP/2 multiplexing interleaves requests and responses into binary frames over a single persistent TCP connection, preventing the latency bottlenecks of serial HTTP/1.1 requests.",
    category: "Networking & Architecture"
  },
  {
    question: "In Node.js, how should CPU-intensive operations (e.g. heavy cryptography, image processing) be executed without blocking the main event loop?",
    options: [
      "Using fs.readFileSync() inside an async function",
      "Offloading work to the worker_threads module or child processes",
      "Wrapping the code in a while(true) loop",
      "Increasing the computer's screen brightness"
    ],
    correctIndex: 1,
    explanation: "worker_threads or background worker queues allow executing CPU-bound algorithmic computation on separate OS threads, preserving low-latency responsiveness for incoming I/O requests on the main loop.",
    category: "Node.js Internals"
  },
  {
    question: "What is the core difference between 'git merge' and 'git rebase'?",
    options: [
      "Merge creates a non-destructive merge commit joining two branch histories; Rebase replays commits sequentially onto the target branch tip creating a linear commit history",
      "Rebase deletes the commit history permanently from GitHub; Merge keeps it",
      "Merge can only be executed by repository administrators",
      "Rebase only works with SVN repositories"
    ],
    correctIndex: 0,
    explanation: "git merge creates a commit that joins histories preserving the exact timeline. git rebase rewrites the feature commits onto the latest base tip, yielding a pristine linear commit history.",
    category: "DevOps & Version Control"
  },
  {
    question: "Which HTTP status code must an API return when an endpoint requires authentication but valid credentials were not provided in the request headers?",
    options: [
      "200 OK",
      "401 Unauthorized",
      "403 Forbidden",
      "404 Not Found"
    ],
    correctIndex: 1,
    explanation: "401 Unauthorized specifies that authentication credentials are required and were either missing or invalid. (403 Forbidden is used when identity is known but access permissions are denied).",
    category: "API Design"
  }
];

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
      "A brute-force O(N^2) checks every pair. Can we do better with a hash map?",
      "As you iterate through the array, store each number's value and index in a hash map. For each number, check if (target - num) exists in your map in O(1) time.",
      "Optimal Time Complexity: O(N), Space Complexity: O(N)."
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
      "Store the most recent index of each character in a hash map. Whenever a duplicate is encountered inside the current window, advance the left pointer past the duplicate's previous index.",
      "Track the maximum length: `maxLen = max(maxLen, right - left + 1)`. Time Complexity: O(N), Space: O(min(m, n))."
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

const EDITOR_THEMES = [
  { id: "vscode-dark", label: "VS Code Dark+" },
  { id: "one-dark", label: "One Dark Pro" },
  { id: "monokai", label: "Monokai" },
  { id: "cyberpunk", label: "Cyberpunk" }
];

export const AssessmentRound = ({ assessmentData, reportId = "default" }) => {
  const { executeCodeSnippet } = useInterview();

  // Storage key for persistence
  const storageKey = `oa_state_${reportId}`;

  // ── Load persisted state or defaults ──
  const [persistedData, setPersistedData] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return null;
  });

  // Active Main Round: "mcq" | "dsa"
  const [activeRound, setActiveRound] = useState(persistedData?.dsaUnlocked ? "dsa" : "mcq");

  // Lock status: Round 2 (DSA) is locked until Round 1 (MCQ) is submitted!
  const [isDsaUnlocked, setIsDsaUnlocked] = useState(Boolean(persistedData?.dsaUnlocked));
  const [showLockedWarning, setShowLockedWarning] = useState(false);

  // ── Round 1: MCQ States ──
  const mcqs = (assessmentData?.mcqs && assessmentData.mcqs.length > 0)
    ? assessmentData.mcqs
    : DEFAULT_MCQS;

  const [mcqState, setMcqState] = useState(persistedData?.mcqCompleted ? "completed" : "idle"); // "idle" | "running" | "completed"
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState(() => persistedData?.userAnswers || new Array(mcqs.length).fill(null));
  const [markedForReview, setMarkedForReview] = useState(() => new Array(mcqs.length).fill(false));
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState(false);

  // Overall MCQ timer (10 minutes total for 10 questions)
  const TOTAL_MCQ_TIME = 10 * 60; // 600s
  const [mcqTimerSeconds, setMcqTimerSeconds] = useState(persistedData?.timeTaken ? TOTAL_MCQ_TIME - persistedData.timeTaken : TOTAL_MCQ_TIME);
  const mcqTimerRef = useRef(null);

  // ── Round 2: DSA States ──
  const dsaQuestions = (assessmentData?.dsaQuestions && assessmentData.dsaQuestions.length > 0)
    ? assessmentData.dsaQuestions
    : DEFAULT_DSA;

  const [selectedDsaIndex, setSelectedDsaIndex] = useState(0);
  const [selectedLang, setSelectedLang] = useState("javascript");
  const [editorTheme, setEditorTheme] = useState("vscode-dark");
  const [fontSize, setFontSize] = useState(14);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Problem solved status tracking
  const [problemSolvedStatus, setProblemSolvedStatus] = useState(() => persistedData?.problemSolved || {});
  const [userCodes, setUserCodes] = useState(() => persistedData?.userCodes || {});
  
  // Left pane subtabs: "problem" | "hints" | "submissions"
  const [activeLeftTab, setActiveLeftTab] = useState("problem");

  // Mobile layout switch: "problem" | "editor" | "console"
  const [mobileViewTab, setMobileViewTab] = useState("problem");

  // Compiler Console States
  const [activeConsoleTab, setActiveConsoleTab] = useState("testcases"); // "testcases" | "results" | "terminal"
  const [activeTestCaseIndex, setActiveTestCaseIndex] = useState(0);
  const [customInput, setCustomInput] = useState("");
  const [useCustomInput, setUseCustomInput] = useState(false);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);
  const [executionOutput, setExecutionOutput] = useState(null);
  const [submissionHistory, setSubmissionHistory] = useState(() => persistedData?.submissionHistory || []);
  const [lastSubmissionAccepted, setLastSubmissionAccepted] = useState(false);

  // DSA Problem Timer
  const activeProblem = dsaQuestions[selectedDsaIndex] || dsaQuestions[0];
  const initialDsaSeconds = (activeProblem?.timeLimitMinutes || (selectedDsaIndex === 0 ? 15 : 30)) * 60;
  const [dsaTimerSeconds, setDsaTimerSeconds] = useState(initialDsaSeconds);
  const [isDsaTimerRunning, setIsDsaTimerRunning] = useState(false);
  const dsaTimerRef = useRef(null);

  const editorTextareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  // Sync current code
  const currentCodeKey = `${selectedDsaIndex}_${selectedLang}`;
  const currentCode = userCodes[currentCodeKey] ?? (activeProblem?.starterCode?.[selectedLang] || "// Write your solution here...\n");

  // ── Sync persistence ──
  const saveStateToStorage = (updates) => {
    try {
      const existing = {
        dsaUnlocked: isDsaUnlocked,
        mcqCompleted: mcqState === "completed",
        userAnswers,
        problemSolved: problemSolvedStatus,
        userCodes,
        submissionHistory,
        ...updates
      };
      localStorage.setItem(storageKey, JSON.stringify(existing));
    } catch (e) {
      // ignore quota errors
    }
  };

  // Sync starter code
  useEffect(() => {
    if (userCodes[currentCodeKey] === undefined) {
      const defaultCode = activeProblem?.starterCode?.[selectedLang] || "// Write your code here...";
      setUserCodes((prev) => ({ ...prev, [currentCodeKey]: defaultCode }));
    }
  }, [selectedDsaIndex, selectedLang, activeProblem]);

  // Reset DSA timer when problem changes
  useEffect(() => {
    const mins = activeProblem?.timeLimitMinutes || (selectedDsaIndex === 0 ? 15 : 30);
    setDsaTimerSeconds(mins * 60);
    setIsDsaTimerRunning(false);
    setExecutionOutput(null);
    setLastSubmissionAccepted(false);
  }, [selectedDsaIndex, activeProblem]);

  // ── MCQ Overall Timer (10m countdown) ──
  useEffect(() => {
    if (mcqState !== "running") return;

    mcqTimerRef.current = setInterval(() => {
      setMcqTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(mcqTimerRef.current);
          handleFinalSubmitMcq();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(mcqTimerRef.current);
  }, [mcqState]);

  // ── DSA Problem Timer ──
  useEffect(() => {
    if (!isDsaTimerRunning) return;

    dsaTimerRef.current = setInterval(() => {
      setDsaTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(dsaTimerRef.current);
          setIsDsaTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(dsaTimerRef.current);
  }, [isDsaTimerRunning]);

  // ── Keyboard ESC to exit fullscreen ──
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen]);

  // ── Synchronize Editor Line Numbers Scrolling ──
  const handleEditorScroll = () => {
    if (editorTextareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = editorTextareaRef.current.scrollTop;
    }
  };

  // ── Handle Code Changes & Tab Indentation ──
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

  // ── MCQ Action Handlers ──
  const handleStartMcq = () => {
    setUserAnswers(new Array(mcqs.length).fill(null));
    setMarkedForReview(new Array(mcqs.length).fill(false));
    setCurrentQIndex(0);
    setMcqTimerSeconds(TOTAL_MCQ_TIME);
    setMcqState("running");
  };

  const handleSelectOption = (optIdx) => {
    const updated = [...userAnswers];
    updated[currentQIndex] = optIdx;
    setUserAnswers(updated);
  };

  const handleClearAnswer = () => {
    const updated = [...userAnswers];
    updated[currentQIndex] = null;
    setUserAnswers(updated);
  };

  const handleToggleReview = () => {
    const updated = [...markedForReview];
    updated[currentQIndex] = !updated[currentQIndex];
    setMarkedForReview(updated);
  };

  const handleFinalSubmitMcq = () => {
    clearInterval(mcqTimerRef.current);
    setShowSubmitConfirmModal(false);
    setMcqState("completed");
    setIsDsaUnlocked(true);

    const score = calculateScore();
    saveStateToStorage({
      dsaUnlocked: true,
      mcqCompleted: true,
      userAnswers,
      mcqScore: score,
      timeTaken: TOTAL_MCQ_TIME - mcqTimerSeconds
    });
  };

  const calculateScore = () => {
    let correct = 0;
    mcqs.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIndex) {
        correct++;
      }
    });
    return correct;
  };

  const scoreCount = calculateScore();
  const answeredCount = userAnswers.filter((a) => a !== null).length;
  const unansweredCount = mcqs.length - answeredCount;
  const scorePercent = Math.round((scoreCount / mcqs.length) * 100);

  // ── Round Switcher with Protection ──
  const handleSwitchToDsa = () => {
    if (!isDsaUnlocked) {
      setShowLockedWarning(true);
      setTimeout(() => setShowLockedWarning(false), 4000);
      return;
    }
    setActiveRound("dsa");
  };

  // ── Reset Boilerplate ──
  const handleResetBoilerplate = () => {
    const confirmed = window.confirm("Reset editor to initial starter code?");
    if (confirmed) {
      const defaultCode = activeProblem?.starterCode?.[selectedLang] || "// Write your code here...";
      handleCodeChange(defaultCode);
      setExecutionOutput(null);
      setLastSubmissionAccepted(false);
    }
  };

  // ── Copy Code ──
  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentCode);
    alert("Code copied to clipboard!");
  };

  // ── Format Seconds to mm:ss ──
  const formatTime = (totalSeconds) => {
    const mins = Math.floor(Math.max(0, totalSeconds) / 60);
    const secs = Math.max(0, totalSeconds) % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // ── Run / Submit Code Execution ──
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

      // Auto switch mobile view to console so the user sees results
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

      // Record submission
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
        stderr: err.response?.data?.message || err.message || "Execution runner encountered an error."
      });
    } finally {
      setIsRunningCode(false);
      setIsSubmittingCode(false);
    }
  };

  // Line numbers count
  const lineCount = Math.max(1, (currentCode.match(/\n/g) || []).length + 1);

  return (
    <div className={`assessment-arena ${isFullscreen ? "is-fullscreen-arena" : ""}`}>
      {/* ── Top Strategy Bar & Round Stepper ── */}
      <header className="arena-topbar">
        <div className="topbar-identity">
          <div className="pulse-indicator">
            <span className="pulse-circle"></span>
            <span className="pulse-label">ASSESSMENT WORKSPACE</span>
          </div>
          <h2 className="arena-title">Technical Candidate Evaluation</h2>
          <p className="arena-subtitle">Official screening test featuring 10 MCQs and 2 Live DSA Coding Problems</p>
        </div>

        {/* Stepper Tabs */}
        <div className="assessment-stepper">
          {/* Step 1: MCQ */}
          <button
            type="button"
            className={`step-pill ${activeRound === "mcq" ? "active" : ""} ${mcqState === "completed" ? "completed" : ""}`}
            onClick={() => setActiveRound("mcq")}
          >
            <div className="step-num">
              {mcqState === "completed" ? "✓" : "1"}
            </div>
            <div className="step-content">
              <span className="step-label">Round 1: Technical MCQs</span>
              <span className="step-status">
                {mcqState === "completed" 
                  ? `Completed (${scoreCount}/${mcqs.length})` 
                  : mcqState === "running" 
                  ? "Test in Progress..." 
                  : "10 Questions • 10 Mins"}
              </span>
            </div>
          </button>

          {/* Stepper Arrow */}
          <div className="stepper-connector">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>

          {/* Step 2: DSA Live Coding */}
          <button
            type="button"
            className={`step-pill ${activeRound === "dsa" ? "active" : ""} ${!isDsaUnlocked ? "locked" : ""}`}
            onClick={handleSwitchToDsa}
            title={!isDsaUnlocked ? "Complete Round 1 (MCQs) first to unlock Live DSA Coding" : "Open DSA Coding Arena"}
          >
            <div className="step-num">
              {isDsaUnlocked ? (
                Object.values(problemSolvedStatus).filter(Boolean).length === dsaQuestions.length ? "✓" : "2"
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              )}
            </div>
            <div className="step-content">
              <div className="step-label-row">
                <span className="step-label">Round 2: Live DSA Arena</span>
                {!isDsaUnlocked && <span className="locked-pill">🔒 Locked</span>}
              </div>
              <span className="step-status">
                {isDsaUnlocked 
                  ? `Unlocked (${Object.values(problemSolvedStatus).filter(Boolean).length}/${dsaQuestions.length} Solved)`
                  : "Submit Round 1 to Unlock"}
              </span>
            </div>
          </button>
        </div>
      </header>

      {/* Locked Alert Toast */}
      {showLockedWarning && (
        <div className="locked-warning-banner">
          <span className="lock-icon">🔒</span>
          <div className="warning-text">
            <strong>Round 2: Live DSA Coding is Currently Locked!</strong>
            <p>Candidate must complete and submit Round 1: Technical MCQs before accessing the live coding questions.</p>
          </div>
          <button type="button" className="close-banner-btn" onClick={() => setShowLockedWarning(false)}>✕</button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ROUND 1: TECHNICAL MCQ SCREENING (10 QUESTIONS)
          ───────────────────────────────────────────────────────────── */}
      {activeRound === "mcq" && (
        <div className="mcq-arena-wrapper">
          {/* 1. Pre-Test Instructions Screen */}
          {mcqState === "idle" && (
            <div className="mcq-intro-card">
              <div className="intro-badge">
                <span>⚡ ROUND 1 PRE-SCREENING</span>
              </div>
              <h2 className="intro-title">Technical Competency & Architecture Screening</h2>
              <p className="intro-desc">
                This round simulates real-world company screening assessments (Google, Amazon, Microsoft).
                Candidate answers <strong>10 high-impact multiple choice questions</strong> covering language internals,
                database indexing, network protocols, and architectural fundamentals.
              </p>

              {/* Requirement Rule Notice */}
              <div className="rule-notice-box">
                <div className="notice-icon">🔒</div>
                <div className="notice-content">
                  <strong>Assessment Requirement:</strong>
                  <p>Submitting this MCQ screening round unlocks <strong>Round 2: Live DSA Coding Arena (2 Problems)</strong>.</p>
                </div>
              </div>

              {/* Stats Highlights */}
              <div className="intro-stats-grid">
                <div className="stat-card">
                  <span className="stat-value">{mcqs.length}</span>
                  <span className="stat-label">Role-Specific Questions</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">10:00</span>
                  <span className="stat-label">Total Time Limit</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">60%</span>
                  <span className="stat-label">Target Benchmark</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">Instant</span>
                  <span className="stat-label">Answer Explanations</span>
                </div>
              </div>

              <div className="intro-actions">
                <button type="button" className="start-mcq-button" onClick={handleStartMcq}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"/>
                  </svg>
                  Start Round 1: MCQ Test (10 Min)
                </button>
              </div>
            </div>
          )}

          {/* 2. Active MCQ Test in Progress */}
          {mcqState === "running" && (
            <div className="mcq-exam-card">
              {/* Exam Top Bar */}
              <div className="exam-header-bar">
                <div className="exam-progress-info">
                  <span className="category-tag">{mcqs[currentQIndex]?.category || "Technical Competency"}</span>
                  <span className="question-count-text">
                    Question <strong>{currentQIndex + 1}</strong> of <strong>{mcqs.length}</strong>
                  </span>
                </div>

                <div className={`exam-timer-pill ${mcqTimerSeconds <= 120 ? "urgent" : ""}`}>
                  <span className="timer-icon">⏱️</span>
                  <span className="timer-val">{formatTime(mcqTimerSeconds)} left</span>
                </div>

                <button
                  type="button"
                  className="finish-exam-btn"
                  onClick={() => setShowSubmitConfirmModal(true)}
                >
                  Submit Test ✓
                </button>
              </div>

              {/* Question Navigation Palette (1 to 10) */}
              <div className="palette-wrap">
                <div className="palette-legend">
                  <span className="legend-item"><span className="dot dot-answered"></span> Answered ({answeredCount})</span>
                  <span className="legend-item"><span className="dot dot-unanswered"></span> Unanswered ({unansweredCount})</span>
                  <span className="legend-item"><span className="dot dot-review"></span> Marked ({markedForReview.filter(Boolean).length})</span>
                </div>
                <div className="palette-grid">
                  {mcqs.map((_, idx) => {
                    const isAnswered = userAnswers[idx] !== null;
                    const isCurrent = currentQIndex === idx;
                    const isMarked = markedForReview[idx];

                    let btnClass = "palette-btn";
                    if (isCurrent) btnClass += " is-current";
                    if (isMarked) btnClass += " is-marked";
                    else if (isAnswered) btnClass += " is-answered";

                    return (
                      <button
                        key={idx}
                        type="button"
                        className={btnClass}
                        onClick={() => setCurrentQIndex(idx)}
                        title={`Jump to Question ${idx + 1}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Main Question Display */}
              <div className="question-content-box">
                <h3 className="question-title-text">{mcqs[currentQIndex]?.question}</h3>

                <div className="options-grid">
                  {mcqs[currentQIndex]?.options?.map((opt, optIdx) => {
                    const isSelected = userAnswers[currentQIndex] === optIdx;
                    const letter = String.fromCharCode(65 + optIdx);

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        className={`option-card ${isSelected ? "selected" : ""}`}
                        onClick={() => handleSelectOption(optIdx)}
                      >
                        <div className="option-letter">{letter}</div>
                        <div className="option-text">{opt}</div>
                        <div className="option-radio">
                          {isSelected && <span className="radio-inner"></span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question Footer Actions */}
              <div className="exam-footer-actions">
                <div className="footer-left-actions">
                  <button
                    type="button"
                    className={`action-btn-neutral ${markedForReview[currentQIndex] ? "active-flag" : ""}`}
                    onClick={handleToggleReview}
                  >
                    🚩 {markedForReview[currentQIndex] ? "Flagged for Review" : "Mark for Review"}
                  </button>

                  {userAnswers[currentQIndex] !== null && (
                    <button
                      type="button"
                      className="action-btn-clear"
                      onClick={handleClearAnswer}
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                <div className="footer-nav-buttons">
                  <button
                    type="button"
                    className="nav-btn prev-btn"
                    disabled={currentQIndex === 0}
                    onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
                  >
                    ← Previous
                  </button>

                  {currentQIndex < mcqs.length - 1 ? (
                    <button
                      type="button"
                      className="nav-btn next-btn"
                      onClick={() => setCurrentQIndex((prev) => Math.min(mcqs.length - 1, prev + 1))}
                    >
                      Next Question →
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="nav-btn submit-prompt-btn"
                      onClick={() => setShowSubmitConfirmModal(true)}
                    >
                      Submit Assessment ✓
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Confirmation Modal */}
          {showSubmitConfirmModal && (
            <div className="modal-backdrop">
              <div className="confirm-modal-box">
                <div className="modal-icon">📋</div>
                <h3>Submit MCQ Assessment?</h3>
                <p>Are you ready to submit your answers? Once submitted, Round 2 (DSA Coding) will be unlocked.</p>

                <div className="summary-pills">
                  <div className="summary-pill answered">
                    <span className="pill-num">{answeredCount}</span>
                    <span className="pill-title">Answered</span>
                  </div>
                  <div className="summary-pill unanswered">
                    <span className="pill-num">{unansweredCount}</span>
                    <span className="pill-title">Unanswered</span>
                  </div>
                  <div className="summary-pill marked">
                    <span className="pill-num">{markedForReview.filter(Boolean).length}</span>
                    <span className="pill-title">Flagged</span>
                  </div>
                </div>

                <div className="modal-buttons">
                  <button
                    type="button"
                    className="modal-cancel-btn"
                    onClick={() => setShowSubmitConfirmModal(false)}
                  >
                    Continue Test
                  </button>
                  <button
                    type="button"
                    className="modal-submit-btn"
                    onClick={handleFinalSubmitMcq}
                  >
                    Confirm &amp; Unlock Round 2
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. Completed State & Performance Breakdown */}
          {mcqState === "completed" && (
            <div className="mcq-completed-view">
              {/* Celebratory Unlock Banner */}
              <div className="unlock-hero-banner">
                <div className="unlock-badge-pill">
                  <span className="sparkle">🎉</span> ROUND 1 COMPLETE &bull; ROUND 2 UNLOCKED
                </div>
                <h2>Congratulations! DSA Coding Arena is Now Available</h2>
                <p>You have successfully submitted your MCQ assessment. You can now launch the Live DSA Compiler or practice in our dedicated full-screen LeetCode IDE.</p>

                <div className="banner-buttons-row">
                  <button
                    type="button"
                    className="launch-dsa-btn"
                    onClick={handleSwitchToDsa}
                  >
                    <span>💻</span> Launch Coding Arena Here
                  </button>

                  <Link
                    to={`/interview/${reportId}/coding`}
                    className="launch-standalone-btn"
                  >
                    <span>🚀</span> Open Full-Screen Coding IDE →
                  </Link>
                </div>
              </div>

              {/* Score Analytics Card */}
              <div className="score-analytics-grid">
                <div className="score-main-card">
                  <div className="score-ring-wrap">
                    <div className="ring-number">{scoreCount}</div>
                    <div className="ring-total">/ {mcqs.length}</div>
                  </div>
                  <div className="score-info">
                    <div className="match-percent">{scorePercent}% Accuracy</div>
                    <p className="evaluation-verdict">
                      {scorePercent >= 80 
                        ? "🌟 Outstanding Technical Mastery - Direct strong hire recommendation."
                        : scorePercent >= 60 
                        ? "👍 Solid Technical Competence - Meets screening threshold."
                        : "⚠️ Needs Review - Review detailed answers below to reinforce fundamentals."}
                    </p>
                  </div>
                </div>

                <div className="retake-actions-box">
                  <div className="retake-title">Want to improve your score?</div>
                  <p>You can retake this round with fresh answers anytime while keeping Round 2 unlocked.</p>
                  <button type="button" className="retake-btn" onClick={handleStartMcq}>
                    🔄 Retake MCQ Assessment
                  </button>
                </div>
              </div>

              {/* Detailed Question Review */}
              <div className="detailed-breakdown-card">
                <div className="breakdown-header">
                  <h3>Question-by-Question Analysis &amp; Answer Strategy</h3>
                  <span className="badge-pill">{mcqs.length} Questions Reviewed</span>
                </div>

                <div className="questions-review-list">
                  {mcqs.map((q, idx) => {
                    const userChoice = userAnswers[idx];
                    const isCorrect = userChoice === q.correctIndex;
                    const didNotAnswer = userChoice === null;

                    return (
                      <div key={idx} className={`review-card ${isCorrect ? "correct" : "incorrect"}`}>
                        <div className="review-card-head">
                          <span className="q-badge">Question {idx + 1}</span>
                          <span className="category-badge">{q.category}</span>
                          <span className={`status-pill ${isCorrect ? "correct" : "wrong"}`}>
                            {isCorrect ? "✓ Correct" : didNotAnswer ? "⏱️ Unanswered" : "✕ Incorrect"}
                          </span>
                        </div>

                        <p className="review-question-text">{q.question}</p>

                        <div className="review-options-grid">
                          {q.options?.map((opt, optIdx) => {
                            const isCandidateChoice = userChoice === optIdx;
                            const isTheRightAnswer = q.correctIndex === optIdx;

                            let optClass = "review-opt-box";
                            if (isTheRightAnswer) optClass += " correct-answer";
                            else if (isCandidateChoice && !isCorrect) optClass += " wrong-choice";

                            return (
                              <div key={optIdx} className={optClass}>
                                <span className="opt-prefix">
                                  {isTheRightAnswer ? "✓ Correct: " : isCandidateChoice ? "✕ Your Choice: " : "• "}
                                </span>
                                <span>{opt}</span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="review-explanation-callout">
                          <strong>💡 Why this answer is correct:</strong>
                          <p>{q.explanation}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ROUND 2: LIVE DSA CODING ARENA (2 DSA QUESTIONS + IDE)
          ───────────────────────────────────────────────────────────── */}
      {activeRound === "dsa" && (
        <div className="dsa-arena-wrapper">
          {/* Top Problem Switcher Bar & Timer */}
          <div className="dsa-topbar-controls">
            <div className="problem-tabs-group">
              {dsaQuestions.map((prob, idx) => {
                const isSolved = problemSolvedStatus[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`dsa-prob-tab ${selectedDsaIndex === idx ? "active" : ""}`}
                    onClick={() => setSelectedDsaIndex(idx)}
                  >
                    <span className={`status-dot ${isSolved ? "solved" : prob.difficulty?.toLowerCase()}`}></span>
                    <span className="prob-title">
                      {idx + 1}. {prob.title || `Problem ${idx + 1}`}
                    </span>
                    <span className={`diff-pill ${prob.difficulty?.toLowerCase()}`}>
                      {prob.difficulty}
                    </span>
                    {isSolved && <span className="solved-badge">✓ Solved</span>}
                  </button>
                );
              })}
            </div>

            {/* Problem Countdown Timer & Fullscreen Toggle */}
            <div className="dsa-header-actions">
              <div className="dsa-clock-pill">
                <span className="clock-symbol">⏳</span>
                <span className={`clock-digits ${dsaTimerSeconds <= 180 ? "urgent" : ""}`}>
                  {formatTime(dsaTimerSeconds)}
                </span>
                <button
                  type="button"
                  className={`timer-ctrl-btn ${isDsaTimerRunning ? "active" : ""}`}
                  onClick={() => setIsDsaTimerRunning(!isDsaTimerRunning)}
                  title={isDsaTimerRunning ? "Pause Timer" : "Start Problem Timer"}
                >
                  {isDsaTimerRunning ? "⏸ Pause" : "▶ Start"}
                </button>
              </div>

              <Link
                to={`/interview/${reportId}/coding`}
                className="standalone-page-btn"
                title="Open Dedicated Full-Screen Coding IDE Page"
              >
                🚀 Full-Screen Coding Page
              </Link>

              <button
                type="button"
                className="fullscreen-toggle-btn"
                onClick={() => setIsFullscreen(!isFullscreen)}
                title={isFullscreen ? "Exit Fullscreen (ESC)" : "Expand into Fullscreen IDE"}
              >
                {isFullscreen ? "Exit Fullscreen ✕" : "⛶ Maximize"}
              </button>
            </div>
          </div>

          {/* Mobile Tab Switcher */}
          <div className="mobile-view-tabs">
            <button
              type="button"
              className={`mobile-tab-btn ${mobileViewTab === "problem" ? "active" : ""}`}
              onClick={() => setMobileViewTab("problem")}
            >
              📄 Problem
            </button>
            <button
              type="button"
              className={`mobile-tab-btn ${mobileViewTab === "editor" ? "active" : ""}`}
              onClick={() => setMobileViewTab("editor")}
            >
              💻 Editor
            </button>
            <button
              type="button"
              className={`mobile-tab-btn ${mobileViewTab === "console" ? "active" : ""}`}
              onClick={() => setMobileViewTab("console")}
            >
              🧪 Console {executionOutput && "•"}
            </button>
          </div>

          {/* Main 2-Column Split Layout */}
          <div className={`dsa-ide-grid ${mobileViewTab ? `show-${mobileViewTab}` : ""}`}>
            {/* ── Left Column: Problem Explorer ── */}
            <section className="problem-explorer-pane">
              {/* Explorer Tab Bar */}
              <div className="explorer-tabs-bar">
                <button
                  type="button"
                  className={`explorer-tab ${activeLeftTab === "problem" ? "active" : ""}`}
                  onClick={() => setActiveLeftTab("problem")}
                >
                  📄 Description
                </button>
                <button
                  type="button"
                  className={`explorer-tab ${activeLeftTab === "hints" ? "active" : ""}`}
                  onClick={() => setActiveLeftTab("hints")}
                >
                  💡 Hints &amp; Approach
                </button>
                <button
                  type="button"
                  className={`explorer-tab ${activeLeftTab === "submissions" ? "active" : ""}`}
                  onClick={() => setActiveLeftTab("submissions")}
                >
                  🕒 Submissions ({submissionHistory.filter(s => s.problemIndex === selectedDsaIndex).length})
                </button>
              </div>

              {/* Tab 1: Problem Description */}
              {activeLeftTab === "problem" && (
                <div className="problem-body-scroll">
                  <div className="problem-hero">
                    <h3 className="problem-title">{activeProblem?.title}</h3>
                    <div className="problem-meta-badges">
                      <span className={`diff-badge-main ${activeProblem?.difficulty?.toLowerCase()}`}>
                        {activeProblem?.difficulty}
                      </span>
                      <span className="meta-time-pill">
                        ⏱️ {activeProblem?.timeLimitMinutes || (selectedDsaIndex === 0 ? 15 : 30)} min recommended
                      </span>
                      {problemSolvedStatus[selectedDsaIndex] && (
                        <span className="meta-accepted-pill">
                          ✓ Accepted Solution
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Problem Statement */}
                  <div className="statement-prose">
                    <p>{activeProblem?.problemStatement}</p>
                  </div>

                  {/* Examples Section */}
                  <div className="examples-wrapper">
                    <h4>Sample Test Cases</h4>
                    {activeProblem?.examples?.map((ex, exIdx) => (
                      <div key={exIdx} className="example-card">
                        <div className="example-header">
                          <span className="example-title">Example {exIdx + 1}</span>
                          <button
                            type="button"
                            className="copy-sample-btn"
                            onClick={() => {
                              navigator.clipboard.writeText(ex.input);
                              alert("Sample input copied to clipboard!");
                            }}
                          >
                            📋 Copy Input
                          </button>
                        </div>
                        <div className="example-row">
                          <span className="ex-label">Input:</span>
                          <code className="ex-val">{ex.input}</code>
                        </div>
                        <div className="example-row">
                          <span className="ex-label">Output:</span>
                          <code className="ex-val">{ex.output}</code>
                        </div>
                        {ex.explanation && (
                          <div className="example-expl">
                            <span className="ex-label">Explanation:</span>
                            <span>{ex.explanation}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Constraints Section */}
                  {activeProblem?.constraints && activeProblem.constraints.length > 0 && (
                    <div className="constraints-wrapper">
                      <h4>Constraints</h4>
                      <ul>
                        {activeProblem.constraints.map((c, cIdx) => (
                          <li key={cIdx}><code>{c}</code></li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Hints & Strategy */}
              {activeLeftTab === "hints" && (
                <div className="problem-body-scroll hints-pane-content">
                  <h4>Algorithmic Strategy &amp; Intuition</h4>
                  {activeProblem?.hints && activeProblem.hints.length > 0 ? (
                    <div className="hints-list">
                      {activeProblem.hints.map((hint, hIdx) => (
                        <div key={hIdx} className="hint-item">
                          <div className="hint-header">Hint {hIdx + 1}</div>
                          <p>{hint}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="hints-fallback">
                      <p><strong>Complexity Guidelines:</strong></p>
                      <ul>
                        <li>Target Time Complexity: O(N) or O(N log N)</li>
                        <li>Target Space Complexity: O(1) auxiliary or O(N) auxiliary</li>
                        <li>Consider edge cases: Empty input, negative numbers, single element.</li>
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Submissions History */}
              {activeLeftTab === "submissions" && (
                <div className="problem-body-scroll submissions-pane-content">
                  <h4>Submission History</h4>
                  {submissionHistory.filter(s => s.problemIndex === selectedDsaIndex).length > 0 ? (
                    <div className="submissions-table-wrap">
                      <table className="submissions-table">
                        <thead>
                          <tr>
                            <th>Status</th>
                            <th>Lang</th>
                            <th>Runtime</th>
                            <th>Test Cases</th>
                            <th>Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {submissionHistory
                            .filter(s => s.problemIndex === selectedDsaIndex)
                            .map((sub, sIdx) => (
                              <tr key={sIdx}>
                                <td>
                                  <span className={`sub-status ${sub.passed ? "accepted" : "failed"}`}>
                                    {sub.passed ? "✓ Accepted" : "✕ Wrong Answer"}
                                  </span>
                                </td>
                                <td>{sub.language}</td>
                                <td>{sub.runtimeMs} ms</td>
                                <td>{sub.passCount}</td>
                                <td>{sub.timestamp}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="empty-submissions">
                      <p>No submissions recorded for this problem yet. Click <strong>"Submit Solution"</strong> to evaluate your code.</p>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* ── Right Column: Professional Code Editor & Console ── */}
            <section className="compiler-pane">
              {/* Editor Toolbar */}
              <div className="editor-top-toolbar">
                <div className="toolbar-left-group">
                  {/* Language Selector */}
                  <div className="lang-dropdown-wrap">
                    <select
                      className="lang-select"
                      value={selectedLang}
                      onChange={(e) => setSelectedLang(e.target.value)}
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.icon} {l.label} ({l.version})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Theme Selector */}
                  <div className="theme-dropdown-wrap">
                    <select
                      className="theme-select"
                      value={editorTheme}
                      onChange={(e) => setEditorTheme(e.target.value)}
                    >
                      {EDITOR_THEMES.map((t) => (
                        <option key={t.id} value={t.id}>{t.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Font Size Selector */}
                  <div className="font-size-group">
                    <button
                      type="button"
                      className="font-btn"
                      onClick={() => setFontSize((s) => Math.max(12, s - 1))}
                      title="Decrease Font"
                    >
                      A-
                    </button>
                    <span className="font-indicator">{fontSize}px</span>
                    <button
                      type="button"
                      className="font-btn"
                      onClick={() => setFontSize((s) => Math.min(20, s + 1))}
                      title="Increase Font"
                    >
                      A+
                    </button>
                  </div>
                </div>

                <div className="toolbar-right-group">
                  <button
                    type="button"
                    className="quick-action-btn"
                    onClick={handlePasteCode}
                    title="Paste code from clipboard"
                  >
                    📥 Paste
                  </button>
                  <button
                    type="button"
                    className="quick-action-btn"
                    onClick={handleResetBoilerplate}
                    title="Reset to default starter template"
                  >
                    ↺ Reset
                  </button>
                  <button
                    type="button"
                    className="quick-action-btn"
                    onClick={handleCopyCode}
                    title="Copy code to clipboard"
                  >
                    📋 Copy
                  </button>
                </div>
              </div>

              {/* Code Editor Container */}
              <div className={`editor-workspace theme-${editorTheme}`} style={{ fontSize: `${fontSize}px` }}>
                {/* Gutter with Line Numbers */}
                <div className="editor-gutter" ref={lineNumbersRef}>
                  {Array.from({ length: lineCount }, (_, i) => (
                    <div key={i} className="line-num">{i + 1}</div>
                  ))}
                </div>

                {/* Actual Editor Textarea */}
                <textarea
                  ref={editorTextareaRef}
                  className="editor-textarea"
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

              {/* Bottom Testbench & Console Panel */}
              <div className="console-testbench-panel">
                {/* Console Navigation Bar */}
                <div className="console-nav-bar">
                  <div className="console-tabs-left">
                    <button
                      type="button"
                      className={`console-nav-btn ${activeConsoleTab === "testcases" ? "active" : ""}`}
                      onClick={() => setActiveConsoleTab("testcases")}
                    >
                      🧪 Test Cases
                    </button>
                    <button
                      type="button"
                      className={`console-nav-btn ${activeConsoleTab === "results" ? "active" : ""}`}
                      onClick={() => setActiveConsoleTab("results")}
                    >
                      📊 Test Results
                      {executionOutput && (
                        <span className={`result-dot ${executionOutput.allPassed ? "passed" : "failed"}`}></span>
                      )}
                    </button>
                    <button
                      type="button"
                      className={`console-nav-btn ${activeConsoleTab === "terminal" ? "active" : ""}`}
                      onClick={() => setActiveConsoleTab("terminal")}
                    >
                      💻 Terminal Logs
                    </button>
                  </div>

                  {executionOutput && (
                    <div className="runtime-badge">
                      ⏱️ {executionOutput.executionTimeMs || executionOutput.totalTimeMs || 0} ms
                    </div>
                  )}
                </div>

                {/* Console Body */}
                <div className="console-view-body">
                  {/* Tab 1: Test Cases */}
                  {activeConsoleTab === "testcases" && (
                    <div className="testcases-body">
                      <div className="testcases-selector-row">
                        {(activeProblem?.testCases || []).map((_, tcIdx) => (
                          <button
                            key={tcIdx}
                            type="button"
                            className={`tc-pill-btn ${activeTestCaseIndex === tcIdx && !useCustomInput ? "active" : ""}`}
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
                          className={`tc-pill-btn custom ${useCustomInput ? "active" : ""}`}
                          onClick={() => setUseCustomInput(true)}
                        >
                          ✎ Custom Input (stdin)
                        </button>
                      </div>

                      {useCustomInput ? (
                        <div className="custom-input-container">
                          <label className="tc-label">Custom Input Data (stdin):</label>
                          <textarea
                            className="custom-stdin-input"
                            value={customInput}
                            onChange={(e) => setCustomInput(e.target.value)}
                            placeholder="Enter arguments or custom input here..."
                            rows={3}
                          />
                        </div>
                      ) : (
                        <div className="tc-details-view">
                          <div className="tc-field-group">
                            <span className="tc-label">Input:</span>
                            <pre className="tc-box">{activeProblem?.testCases?.[activeTestCaseIndex]?.input || "None"}</pre>
                          </div>
                          <div className="tc-field-group">
                            <span className="tc-label">Expected Output:</span>
                            <pre className="tc-box">{activeProblem?.testCases?.[activeTestCaseIndex]?.expectedOutput || "None"}</pre>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 2: Test Results */}
                  {activeConsoleTab === "results" && (
                    <div className="results-body">
                      {isRunningCode || isSubmittingCode ? (
                        <div className="console-spinner-state">
                          <div className="spinner-loader"></div>
                          <p>
                            {isSubmittingCode 
                              ? `Evaluating solution across ${selectedLang} runtime suite...`
                              : `Executing code against test cases in ${selectedLang}...`}
                          </p>
                        </div>
                      ) : executionOutput ? (
                        <div className="results-content">
                          {lastSubmissionAccepted && (
                            <div className="accepted-banner">
                              <span className="trophy">🎉</span>
                              <div>
                                <strong>ACCEPTED! All Test Cases Passed!</strong>
                                <p>Your algorithmic solution executed cleanly and passed all verification cases.</p>
                              </div>
                            </div>
                          )}

                          {executionOutput.results ? (
                            <div className="testcase-results-cards">
                              {executionOutput.results.map((res, rIdx) => (
                                <div key={rIdx} className={`result-card ${res.passed ? "passed" : "failed"}`}>
                                  <div className="result-card-head">
                                    <span className={`status-tag ${res.passed ? "passed" : "failed"}`}>
                                      {res.passed ? "✓ Passed" : "✕ Failed"}
                                    </span>
                                    <span className="test-name">Test Case {res.testCaseNumber}</span>
                                    <span className="test-time">{res.executionTimeMs} ms</span>
                                  </div>

                                  <div className="result-details-grid">
                                    <div className="detail-item">
                                      <span className="detail-label">Input:</span>
                                      <pre>{res.input || "<empty>"}</pre>
                                    </div>
                                    <div className="detail-item">
                                      <span className="detail-label">Expected:</span>
                                      <pre>{res.expectedOutput}</pre>
                                    </div>
                                    <div className="detail-item">
                                      <span className="detail-label">Your Output:</span>
                                      <pre>{res.actualOutput || "<no output>"}</pre>
                                    </div>
                                    {res.stderr && (
                                      <div className="detail-item full-width error">
                                        <span className="detail-label">Error Output:</span>
                                        <pre>{res.stderr}</pre>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="single-run-output">
                              <span className="output-label">Process Output:</span>
                              <pre>{executionOutput.output || executionOutput.stderr || "Process finished with no stdout output."}</pre>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="empty-console-state">
                          <p>Click <strong>"Run Code"</strong> to test your solution or <strong>"Submit Solution"</strong> to verify all cases.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 3: Terminal Logs */}
                  {activeConsoleTab === "terminal" && (
                    <div className="terminal-body">
                      {executionOutput ? (
                        <pre className="terminal-pre">
                          {executionOutput.stderr ? (
                            <span className="stderr-block">{executionOutput.stderr}</span>
                          ) : (
                            <span className="stdout-block">{executionOutput.output || "Execution completed with 0 exit code. Clean run."}</span>
                          )}
                        </pre>
                      ) : (
                        <div className="empty-terminal-prompt">
                          <code>$ Ready. Press "Run Code" to compile and execute in {selectedLang}.</code>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Action Controls Bar */}
                <div className="compiler-bottom-bar">
                  <div className="shortcut-hint">
                    <code>Ctrl + Enter</code> to Run
                  </div>

                  <div className="action-buttons-group">
                    <button
                      type="button"
                      className="run-btn"
                      onClick={() => handleRunCode(false)}
                      disabled={isRunningCode || isSubmittingCode}
                    >
                      {isRunningCode ? (
                        <>
                          <span className="btn-spinner-icon"></span>
                          Running...
                        </>
                      ) : (
                        <>
                          <span>▶</span> Run Code
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="submit-btn"
                      onClick={() => handleRunCode(true)}
                      disabled={isRunningCode || isSubmittingCode}
                    >
                      {isSubmittingCode ? (
                        <>
                          <span className="btn-spinner-icon"></span>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <span>✓</span> Submit Solution
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentRound;
