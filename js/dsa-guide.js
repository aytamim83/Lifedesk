(function () {
  const topics = [
    {
      id: "arrays-two-pointers", title: "Arrays & Two Pointers", category: "Arrays", difficulty: "Beginner", visual: "two-pointers",
      intro: "On a sorted array, two pointers move inward. Compare their live sum with the target: move left to increase the sum, or right to decrease it.",
      time: "O(n)", space: "O(1)",
      code: "#include <iostream>\n#include <vector>\n\nbool hasPairWithSum(const std::vector<int>& values, int target) {\n    int left = 0;\n    int right = static_cast<int>(values.size()) - 1;\n    while (left < right) {\n        const int sum = values[left] + values[right];\n        if (sum == target) return true;\n        if (sum < target) ++left;\n        else --right;\n    }\n    return false;\n}\n\nint main() {\n    const std::vector<int> values{1, 2, 4, 6, 9};\n          return hasPairWithSum(values, 8) ? 0 : 1;\n}"
    },
    {
      id: "binary-search", title: "Binary Search", category: "Arrays", difficulty: "Beginner", visual: "binary-search",
      intro: "On a sorted array, compare the middle element with the target and discard the half that cannot contain it. Each comparison halves the search range.",
      time: "O(log n)", space: "O(1)",
      code: "#include <iostream>\n#include <vector>\n\nint binarySearch(const std::vector<int>& values, int target) {\n    int low = 0;\n    int high = static_cast<int>(values.size()) - 1;\n    while (low <= high) {\n        const int mid = low + (high - low) / 2;\n        if (values[mid] == target) return mid;\n        if (values[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}\n\nint main() {\n    const std::vector<int> values{2, 4, 7, 10, 14, 18};\n    return binarySearch(values, 10) == 3 ? 0 : 1;\n}"
    },
    {
      id: "bubble-sort", title: "Bubble Sort", category: "Sorting", difficulty: "Beginner", visual: "bubble",
      intro: "Bubble sort compares adjacent values and swaps an out-of-order pair. Each pass moves the largest unsorted value to the right edge.",
      time: "O(n²)", space: "O(1)",
      code: "#include <vector>\n\nvoid bubbleSort(std::vector<int>& values) {\n    for (int end = static_cast<int>(values.size()) - 1; end > 0; --end) {\n        for (int i = 0; i < end; ++i) {\n            if (values[i] > values[i + 1]) {\n                const int temp = values[i];\n                values[i] = values[i + 1];\n                values[i + 1] = temp;\n            }\n        }\n    }\n}\n\nint main() {\n    std::vector<int> values{5, 1, 4, 2, 8};\n    bubbleSort(values);\n    return values.front() == 1 ? 0 : 1;\n}"
    },
    {
      id: "selection-insertion-sort", title: "Selection & Insertion Sort", category: "Sorting", difficulty: "Beginner",
      intro: "Selection sort scans the unsorted suffix for its minimum; insertion sort shifts larger values to make room for a key. Both grow a sorted prefix from the left.",
      time: "O(n²)", space: "O(1)", visual: "sort",
      codeByMode: {
        selection: "#include <algorithm>\n#include <cstddef>\n#include <utility>\n#include <vector>\n\nvoid selectionSort(std::vector<int>& values) {\n    for (std::size_t i = 0; i < values.size(); ++i) {\n        std::size_t minIndex = i;\n        for (std::size_t j = i + 1; j < values.size(); ++j) {\n            if (values[j] < values[minIndex]) minIndex = j;\n        }\n        std::swap(values[i], values[minIndex]);\n    }\n}\n\nint main() {\n    std::vector<int> values{6, 3, 8, 2, 5};\n    selectionSort(values);\n    return values.front() == 2 ? 0 : 1;\n}",
        insertion: "#include <cstddef>\n#include <vector>\n\nvoid insertionSort(std::vector<int>& values) {\n    for (std::size_t i = 1; i < values.size(); ++i) {\n        const int key = values[i];\n        std::size_t j = i;\n        while (j > 0 && values[j - 1] > key) {\n            values[j] = values[j - 1];\n            --j;\n        }\n        values[j] = key;\n    }\n}\n\nint main() {\n    std::vector<int> values{6, 3, 8, 2, 5};\n    insertionSort(values);\n    return values.front() == 2 ? 0 : 1;\n}"
      }
    },
    {
      id: "merge-sort", title: "Merge Sort", category: "Sorting", difficulty: "Intermediate",
      intro: "Merge sort divides the range until each piece has one value, then merges neighboring sorted pieces. Each level processes n values and there are log n levels.",
      time: "O(n log n)", space: "O(n)", visual: "merge",
      code: "#include <algorithm>\n#include <vector>\n\nvoid merge(std::vector<int>& values, int left, int mid, int right) {\n    std::vector<int> temp;\n    int i = left;\n    int j = mid + 1;\n    while (i <= mid && j <= right) {\n        if (values[i] <= values[j]) temp.push_back(values[i++]);\n        else temp.push_back(values[j++]);\n    }\n    while (i <= mid) temp.push_back(values[i++]);\n    while (j <= right) temp.push_back(values[j++]);\n    std::copy(temp.begin(), temp.end(), values.begin() + left);\n}\n\nvoid mergeSort(std::vector<int>& values, int left, int right) {\n    if (left >= right) return;\n    const int mid = left + (right - left) / 2;\n    mergeSort(values, left, mid);\n    mergeSort(values, mid + 1, right);\n    merge(values, left, mid, right);\n}\n\nint main() {\n    std::vector<int> values{8, 3, 6, 2, 7, 1};\n    mergeSort(values, 0, static_cast<int>(values.size()) - 1);\n    return values.front() == 1 ? 0 : 1;\n}"
    },
    {
      id: "stack", title: "Stack (LIFO)", category: "Structures", difficulty: "Beginner", visual: "stack",
      intro: "A stack adds and removes values at one end. The most recently pushed value is always the first one popped (last in, first out).",
      time: "O(1) per operation", space: "O(n)",
      code: "#include <iostream>\n#include <stack>\n\nint main() {\n    std::stack<int> values;\n    values.push(10);\n    values.push(20);\n    values.push(30);\n    std::cout << values.top() << '\\n';\n    values.pop();\n    std::cout << values.top() << '\\n';\n}"
    },
    {
      id: "queue", title: "Queue (FIFO)", category: "Structures", difficulty: "Beginner", visual: "queue",
      intro: "A queue adds at the rear and removes at the front. The earliest enqueued value leaves first (first in, first out).",
      time: "O(1) per operation", space: "O(n)",
      code: "#include <iostream>\n#include <queue>\n\nint main() {\n    std::queue<int> values;\n    values.push(10);\n    values.push(20);\n    values.push(30);\n    std::cout << values.front() << '\\n';\n    values.pop();\n    std::cout << values.front() << '\\n';\n}"
    },
    {
      id: "linked-list", title: "Linked List", category: "Structures", difficulty: "Beginner", visual: "linked-list",
      intro: "A singly linked list stores values in nodes, each holding a pointer to the next node. Traversal follows links from head until the target is found or the list ends.",
      time: "O(n) to search", space: "O(1) extra space",
      code: "#include <iostream>\n\nstruct Node {\n    int value;\n    Node* next;\n};\n\nNode* find(Node* head, int target) {\n    Node* current = head;\n    while (current != nullptr) {\n        if (current->value == target) return current;\n        current = current->next;\n    }\n    return nullptr;\n}\n\nint main() {\n    Node fourth{12, nullptr};\n    Node third{8, &fourth};\n    Node second{5, &third};\n    Node first{3, &second};\n    return find(&first, 8) == &third ? 0 : 1;\n}"
    },
    {
      id: "recursion", title: "Recursion", category: "Foundations", difficulty: "Beginner", visual: "recursion",
      intro: "A recursive function solves smaller versions of the same problem. The call stack grows until the base case, then each waiting call returns a result.",
      time: "O(n)", space: "O(n) call stack",
      code: "#include <iostream>\n\nint factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    std::cout << factorial(4) << '\\n';\n}"
    },
    {
      id: "sliding-window", title: "Sliding Window", category: "Arrays", difficulty: "Intermediate",
      intro: "A fixed-size window tracks a contiguous range. After the first sum, subtract the value leaving the window and add the value entering it instead of summing k values again.",
      time: "O(n)", space: "O(1)", visual: "window",
      code: "#include <algorithm>\n#include <cstddef>\n#include <vector>\n\nlong long maxSumSubarray(const std::vector<int>& values, std::size_t k) {\n    if (k == 0 || k > values.size()) return 0;\n    long long currentSum = 0;\n    for (std::size_t i = 0; i < k; ++i) currentSum += values[i];\n    long long maxSum = currentSum;\n    for (std::size_t right = k; right < values.size(); ++right) {\n        currentSum -= values[right - k];\n        currentSum += values[right];\n        maxSum = std::max(maxSum, currentSum);\n    }\n    return maxSum;\n}\n\nint main() {\n    const std::vector<int> values{2, 1, 5, 1, 3, 2};\n    return maxSumSubarray(values, 3) == 9 ? 0 : 1;\n}"
    },
    {
      id: "hashing-frequency-map", title: "Hashing & Frequency Map", category: "Data structures", difficulty: "Intermediate",
      intro: "An unordered_map hashes each key to a bucket and stores its value there. Frequency counting uses average O(1) lookup and update per element; worst-case collisions can be slower.",
      time: "O(n) average", space: "O(n)", visual: "hash",
      code: "#include <unordered_map>\n#include <vector>\n\nstd::unordered_map<int, int> frequencyCount(const std::vector<int>& values) {\n    std::unordered_map<int, int> frequency;\n    for (int value : values) {\n        ++frequency[value];\n    }\n    return frequency;\n}\n\nint main() {\n    const auto frequency = frequencyCount({4, 2, 4, 1, 2, 4});\n    return frequency.at(4) == 3 ? 0 : 1;\n}"
    },
    {
      id: "graph-traversal", title: "Graph Traversal: BFS & DFS", category: "Graphs", difficulty: "Intermediate",
      intro: "Breadth-first search explores a graph with a queue; depth-first search follows a path using a stack. A visited set prevents revisiting nodes and handles cycles.",
      time: "O(V + E)", space: "O(V)", visual: "graph",
      codeByMode: {
        bfs: "#include <queue>\n#include <vector>\n\nstd::vector<int> bfs(const std::vector<std::vector<int>>& graph, int start) {\n    std::vector<bool> visited(graph.size(), false);\n    std::queue<int> pending;\n    std::vector<int> order;\n    visited[start] = true;\n    pending.push(start);\n    while (!pending.empty()) {\n        int node = pending.front();\n        pending.pop();\n        order.push_back(node);\n        for (int next : graph[node]) {\n            if (!visited[next]) {\n                visited[next] = true;\n                pending.push(next);\n            }\n        }\n    }\n    return order;\n}\n\nint main() {\n    const std::vector<std::vector<int>> graph{{1, 2}, {0, 3, 4}, {0, 4}, {1, 5}, {1, 2, 5}, {3, 4}};\n    return bfs(graph, 0).size() == graph.size() ? 0 : 1;\n}",
        dfs: "#include <vector>\n\nstd::vector<int> dfs(const std::vector<std::vector<int>>& graph, int start) {\n    std::vector<bool> visited(graph.size(), false);\n    std::vector<int> pending{start};\n    std::vector<int> order;\n    while (!pending.empty()) {\n        int node = pending.back();\n        pending.pop_back();\n        if (visited[node]) continue;\n        visited[node] = true;\n        order.push_back(node);\n        for (auto it = graph[node].rbegin(); it != graph[node].rend(); ++it) {\n            if (!visited[*it]) pending.push_back(*it);\n        }\n    }\n    return order;\n}\n\nint main() {\n    const std::vector<std::vector<int>> graph{{1, 2}, {0, 3, 4}, {0, 4}, {1, 5}, {1, 2, 5}, {3, 4}};\n    return dfs(graph, 0).size() == graph.size() ? 0 : 1;\n}"
    }
    }
  ];

  const categories = ["All topics", "Arrays", "Foundations", "Sorting", "Structures", "Data structures", "Graphs"];
  const sortValues = [6, 3, 8, 2, 5];
  const bubbleValues = [5, 1, 4, 2, 8];
  const pointerValues = [1, 2, 4, 6, 9];
  const binaryValues = [2, 4, 7, 10, 14, 18];
  const mergeValues = [8, 3, 6, 2, 7, 1];
  const windowValues = [2, 1, 5, 1, 3, 2];
  const frequencyValues = [4, 2, 4, 1, 2, 4];
  const graphEdges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [3, 5], [4, 5]];
  let activeTopicId = topics[0].id;
  let activeStep = 0;
  let activeMode = "";
  let activeFilter = "All topics";
  let searchQuery = "";
  let playTimer = null;
  let speed = 900;

  const esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  };
  const copy = function (values) { return values.slice(); };
  const codeFor = function (topic, mode) { return topic.codeByMode ? topic.codeByMode[mode] : topic.code; };
  const modeFor = function (topic) {
    if (topic.visual === "sort") return activeMode || "selection";
    if (topic.visual === "graph") return activeMode || "bfs";
    return "";
  };

  function traceTwoPointers() {
    let left = 0;
    let right = pointerValues.length - 1;
    const target = 8;
    const frames = [];
    while (left < right) {
      const sum = pointerValues[left] + pointerValues[right];
      frames.push({ values: copy(pointerValues), left: left, right: right, sum: sum, target: target, line: 8, explanation: "Add the values at L and R: " + pointerValues[left] + " + " + pointerValues[right] + " = " + sum + "." });
      if (sum === target) {
        frames.push({ values: copy(pointerValues), left: left, right: right, sum: sum, target: target, found: true, line: 9, explanation: "The sum equals the target. The pair is found at indices " + left + " and " + right + "." });
        return frames;
      }
      if (sum < target) {
        frames.push({ values: copy(pointerValues), left: left, right: right, sum: sum, target: target, line: 11, explanation: sum + " is below " + target + ". Move L right to increase the sum of this sorted array." });
        left += 1;
      } else {
        frames.push({ values: copy(pointerValues), left: left, right: right, sum: sum, target: target, line: 12, explanation: sum + " is above " + target + ". Move R left to decrease the sum." });
        right -= 1;
      }
    }
    return frames;
  }

  function traceBinarySearch() {
    const target = 10;
    let low = 0;
    let high = binaryValues.length - 1;
    const frames = [];
    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      frames.push({ values: copy(binaryValues), low: low, high: high, mid: mid, target: target, line: 8, explanation: "Search the active range [" + low + ", " + high + "] and inspect its midpoint at index " + mid + "." });
      if (binaryValues[mid] === target) {
        frames.push({ values: copy(binaryValues), low: low, high: high, mid: mid, target: target, found: true, line: 9, explanation: "The middle value is " + target + ", so the target is found at index " + mid + "." });
        return frames;
      }
      if (binaryValues[mid] < target) {
        frames.push({ values: copy(binaryValues), low: low, high: high, mid: mid, target: target, line: 11, explanation: binaryValues[mid] + " is less than " + target + ". Eliminate the midpoint and everything to its left." });
        low = mid + 1;
      } else {
        frames.push({ values: copy(binaryValues), low: low, high: high, mid: mid, target: target, line: 12, explanation: binaryValues[mid] + " is greater than " + target + ". Eliminate the midpoint and everything to its right." });
        high = mid - 1;
      }
    }
    frames.push({ values: copy(binaryValues), low: low, high: high, target: target, line: 13, found: false, explanation: "The active range is empty, so the target is not present." });
    return frames;
  }

  function traceBubble() {
    const values = copy(bubbleValues);
    const frames = [];
    for (let end = values.length - 1; end > 0; end -= 1) {
      for (let index = 0; index < end; index += 1) {
        const shouldSwap = values[index] > values[index + 1];
        frames.push({ values: copy(values), compare: [index, index + 1], sortedFrom: end + 1, line: 6, explanation: "Compare adjacent bars " + values[index] + " and " + values[index + 1] + (shouldSwap ? "; they are out of order." : "; they are already in order.") });
        if (shouldSwap) {
          const value = values[index];
          values[index] = values[index + 1];
          values[index + 1] = value;
          frames.push({ values: copy(values), compare: [index, index + 1], sortedFrom: end + 1, swapped: true, line: 8, explanation: "Swap the pair. The larger value moves one position toward the right edge." });
        }
      }
      frames.push({ values: copy(values), sortedFrom: end, line: 4, explanation: "Pass complete: " + values[end] + " is now fixed in its final position." });
    }
    frames.push({ values: copy(values), sortedFrom: values.length, line: 4, explanation: "Every bar is green because the array is sorted in ascending order." });
    return frames;
  }

  function traceStructure(kind) {
    let items = [];
    const frames = [];
    if (kind === "stack") {
      const operations = [
        { action: "push", value: 10, line: 6 }, { action: "push", value: 20, line: 7 },
        { action: "push", value: 30, line: 8 }, { action: "pop", value: 30, line: 10 },
        { action: "pop", value: 20, line: 11 }
      ];
      frames.push({ items: [], line: 5, explanation: "The stack is empty. Push adds a new item at the TOP." });
      operations.forEach(function (operation) {
        if (operation.action === "push") items.push(operation.value);
        else items.pop();
        frames.push({ items: copy(items), action: operation.action, value: operation.value, line: operation.line,
          explanation: operation.action === "push" ? "Push " + operation.value + " onto the top. It will be the next item removed." : "Pop removes " + operation.value + " from the top; earlier values remain below it." });
      });
    } else {
      const operations = [
        { action: "enqueue", value: 10, line: 6 }, { action: "enqueue", value: 20, line: 7 },
        { action: "enqueue", value: 30, line: 8 }, { action: "dequeue", value: 10, line: 10 },
        { action: "dequeue", value: 20, line: 11 }
      ];
      frames.push({ items: [], line: 5, explanation: "The queue is empty. New items enter at REAR and leave from FRONT." });
      operations.forEach(function (operation) {
        if (operation.action === "enqueue") items.push(operation.value);
        else items.shift();
        frames.push({ items: copy(items), action: operation.action, value: operation.value, line: operation.line,
          explanation: operation.action === "enqueue" ? "Enqueue " + operation.value + " at the rear. Existing items stay ahead of it." : "Dequeue removes " + operation.value + " from the front, the item that arrived earliest." });
      });
    }
    return frames;
  }

  function traceLinkedList() {
    const values = [3, 5, 8, 12];
    const target = 8;
    const frames = [];
    for (let index = 0; index < values.length; index += 1) {
      const found = values[index] === target;
      frames.push({ values: copy(values), current: index, target: target, found: found, line: found ? 12 : 13,
        explanation: found ? "curr points to value 8, which matches the target. Return this node." : "curr is at " + values[index] + ". It does not match, so follow its next pointer." });
      if (found) break;
    }
    return frames;
  }

  function traceRecursion() {
    const frames = [];
    const stack = [];
    for (let n = 4; n >= 1; n -= 1) {
      stack.push({ n: n, waiting: n > 1 ? n + " × factorial(" + (n - 1) + ")" : "base case" });
      frames.push({ stack: stack.map(function (item) { return Object.assign({}, item); }), line: n === 1 ? 4 : 6,
        explanation: n === 1 ? "factorial(1) reaches the base case and returns 1." : "Call factorial(" + n + ") and pause this frame while factorial(" + (n - 1) + ") runs." });
    }
    let result = 1;
    while (stack.length) {
      const frame = stack.pop();
      result *= frame.n;
      frames.push({ stack: stack.map(function (item) { return Object.assign({}, item); }), returned: frame.n === 1 ? 1 : result,
        returning: frame.n, line: frame.n === 1 ? 4 : 6,
        explanation: frame.n === 1 ? "Return 1 from the base case." : "Unwind factorial(" + frame.n + "): " + frame.n + " × " + (result / frame.n) + " = " + result + "." });
    }
    frames.push({ stack: [], returned: result, returning: 4, line: 9, explanation: "All waiting calls have returned. factorial(4) = 24." });
    return frames;
  }

  function traceSort(mode) {
    const values = copy(sortValues);
    const frames = [{ values: copy(values), line: mode === "selection" ? 7 : 5, sorted: mode === "selection" ? 0 : 1, explanation: "Start with an unsorted array. The sorted prefix will grow from the left." }];
    if (mode === "selection") {
      for (let i = 0; i < values.length; i += 1) {
        let minIndex = i;
        frames.push({ values: copy(values), line: 8, sorted: i, scan: i, minIndex: minIndex, explanation: "Assume the first unsorted value is the minimum." });
        for (let j = i + 1; j < values.length; j += 1) {
          frames.push({ values: copy(values), line: 10, sorted: i, scan: j, minIndex: minIndex, explanation: "Compare this value with the minimum found so far." });
          if (values[j] < values[minIndex]) {
            minIndex = j;
            frames.push({ values: copy(values), line: 10, sorted: i, scan: j, minIndex: minIndex, explanation: "A smaller value was found; move the minimum marker." });
          }
        }
        const held = values[i];
        values[i] = values[minIndex];
        values[minIndex] = held;
        frames.push({ values: copy(values), line: 12, sorted: i + 1, scan: i, minIndex: i, explanation: "Place the minimum at the left edge of the unsorted suffix." });
      }
    } else {
      for (let i = 1; i < values.length; i += 1) {
        const key = values[i];
        let j = i;
        frames.push({ values: copy(values), line: 6, sorted: i, keyIndex: i, scan: i, key: key, explanation: "Hold this value as the key; the prefix before it is already sorted." });
        while (j > 0 && values[j - 1] > key) {
          frames.push({ values: copy(values), line: 9, sorted: i, keyIndex: null, scan: j - 1, key: key, keyHeld: true, explanation: "The value to the left is larger than the key, so shift it one place right." });
          values[j] = values[j - 1];
          j -= 1;
          frames.push({ values: copy(values), line: 10, sorted: i, keyIndex: null, scan: j, key: key, keyHeld: true, explanation: "Move the scan position left to find where the key belongs." });
        }
        values[j] = key;
        frames.push({ values: copy(values), line: 12, sorted: i + 1, keyIndex: j, scan: j, key: key, explanation: "Insert the key into its sorted position; the sorted prefix grows by one." });
      }
    }
    frames.push({ values: copy(values), line: mode === "selection" ? 14 : 12, sorted: values.length, explanation: "The full array is now sorted in ascending order." });
    return frames;
  }

  function traceMerge() {
    const values = copy(mergeValues);
    const frames = [{ values: copy(values), line: 18, low: 0, high: values.length - 1, phase: "start", explanation: "Begin with the full range. Each split creates two smaller ranges." }];
    function sort(left, right) {
      if (left >= right) return;
      const mid = left + Math.floor((right - left) / 2);
      frames.push({ values: copy(values), line: 19, low: left, mid: mid, high: right, phase: "split", explanation: "Split this range into a left half and a right half." });
      sort(left, mid);
      sort(mid + 1, right);
      let i = left;
      let j = mid + 1;
      const merged = [];
      while (i <= mid && j <= right) {
        frames.push({ values: copy(values), line: 9, low: left, mid: mid, high: right, leftPointer: i, rightPointer: j, merged: copy(merged), phase: "compare", explanation: "Compare the front values of both sorted halves." });
        if (values[i] <= values[j]) merged.push(values[i++]);
        else merged.push(values[j++]);
        frames.push({ values: copy(values), line: 9, low: left, mid: mid, high: right, leftPointer: i, rightPointer: j, merged: copy(merged), phase: "merge", explanation: "Append the smaller value to the temporary merged range." });
      }
      while (i <= mid) {
        merged.push(values[i++]);
        frames.push({ values: copy(values), line: 12, low: left, mid: mid, high: right, leftPointer: i, rightPointer: j, merged: copy(merged), phase: "merge", explanation: "Append the remaining value from the left half." });
      }
      while (j <= right) {
        merged.push(values[j++]);
        frames.push({ values: copy(values), line: 13, low: left, mid: mid, high: right, leftPointer: i, rightPointer: j, merged: copy(merged), phase: "merge", explanation: "Append the remaining value from the right half." });
      }
      for (let offset = 0; offset < merged.length; offset += 1) values[left + offset] = merged[offset];
      frames.push({ values: copy(values), line: 14, low: left, mid: mid, high: right, merged: copy(merged), phase: "copy", explanation: "Copy the merged sorted range back into the array." });
    }
    sort(0, values.length - 1);
    frames.push({ values: copy(values), line: 22, low: 0, high: values.length - 1, phase: "done", explanation: "All recursive ranges have merged; the array is sorted." });
    return frames;
  }

  function traceWindow() {
    const k = 3;
    let currentSum = 0;
    const frames = [{ values: copy(windowValues), line: 9, start: 0, currentSum: 0, maxSum: 0, explanation: "Add the first k values to create the initial window." }];
    for (let i = 0; i < k; i += 1) {
      currentSum += windowValues[i];
      frames.push({ values: copy(windowValues), line: 11, start: 0, currentSum: currentSum, maxSum: 0, incoming: i, explanation: "Add this value to the initial window sum." });
    }
    let maxSum = currentSum;
    frames.push({ values: copy(windowValues), line: 12, start: 0, currentSum: currentSum, maxSum: maxSum, explanation: "The first complete window is the best sum seen so far." });
    for (let right = k; right < windowValues.length; right += 1) {
      const start = right - k + 1;
      currentSum -= windowValues[right - k];
      frames.push({ values: copy(windowValues), line: 14, start: start - 1, outgoing: right - k, currentSum: currentSum, maxSum: maxSum, explanation: "Subtract the value that is leaving the left side of the window." });
      currentSum += windowValues[right];
      maxSum = Math.max(maxSum, currentSum);
      frames.push({ values: copy(windowValues), line: 15, start: start, incoming: right, outgoing: right - k, currentSum: currentSum, maxSum: maxSum, explanation: "Add the incoming value, slide right once, then compare the updated sum with maxSum." });
    }
    frames.push({ values: copy(windowValues), line: 18, start: windowValues.length - k, currentSum: currentSum, maxSum: maxSum, explanation: "The maximum sum of any size-3 window is " + maxSum + "." });
    return frames;
  }

  function traceHash() {
    const buckets = {};
    const frames = [{ values: copy(frequencyValues), buckets: {}, currentIndex: -1, line: 6, explanation: "The map starts empty. Process each value and update its frequency." }];
    frequencyValues.forEach(function (value, index) {
      const hashBucket = value % 5;
      const found = Object.prototype.hasOwnProperty.call(buckets, value);
      buckets[value] = (buckets[value] || 0) + 1;
      frames.push({
        values: copy(frequencyValues), buckets: Object.assign({}, buckets), currentIndex: index, key: value,
        hashBucket: hashBucket, lookup: found ? "hit" : "miss", line: 8,
        explanation: found
          ? "Hash the key to its bucket, find the existing entry, and increment its count."
          : "Hash the key to its bucket. No matching key exists yet, so create it with count 1."
      });
    });
    frames.push({ values: copy(frequencyValues), buckets: Object.assign({}, buckets), currentIndex: -1, line: 9, explanation: "The map now contains the frequency of every distinct value." });
    return frames;
  }

  function traceGraph(mode) {
    const adjacency = [[1, 2], [0, 3, 4], [0, 4], [1, 5], [1, 2, 5], [3, 4]];
    const discovered = new Set([0]);
    const visited = new Set();
    const order = [];
    const frontier = [0];
    const frames = [{ frontier: copy(frontier), order: [], visited: [], line: mode === "bfs" ? 9 : 5, explanation: "Start at node 0. The frontier stores nodes that still need processing." }];
    while (frontier.length) {
      const node = mode === "bfs" ? frontier.shift() : frontier.pop();
      if (visited.has(node)) {
        frames.push({ node: node, frontier: copy(frontier), order: copy(order), visited: Array.from(visited), line: 10, explanation: "This node was already visited through another path, so discard this duplicate stack entry." });
        continue;
      }
      visited.add(node);
      order.push(node);
      frames.push({ node: node, frontier: copy(frontier), order: copy(order), visited: Array.from(visited), line: mode === "bfs" ? 13 : 12, explanation: "Visit node " + node + " and add it to the traversal order." });
      const neighbors = mode === "bfs" ? adjacency[node] : adjacency[node].slice().reverse();
      neighbors.forEach(function (next) {
        frames.push({ node: node, edge: [node, next], frontier: copy(frontier), order: copy(order), visited: Array.from(visited), line: mode === "bfs" ? 14 : 14, explanation: "Inspect edge " + node + " → " + next + " and check whether the neighbor is unvisited." });
        const shouldEnqueue = mode === "bfs" ? !discovered.has(next) : !visited.has(next);
        if (shouldEnqueue) {
          if (mode === "bfs") discovered.add(next);
          frontier.push(next);
          frames.push({ node: node, edge: [node, next], frontier: copy(frontier), order: copy(order), visited: Array.from(visited), line: mode === "bfs" ? 17 : 15, explanation: "Add node " + next + " to the " + (mode === "bfs" ? "queue" : "stack") + " so it will be visited later." });
        }
      });
    }
    frames.push({ frontier: [], order: copy(order), visited: Array.from(visited), line: mode === "bfs" ? 21 : 19, explanation: "The frontier is empty. Every reachable node has been visited." });
    return frames;
  }

  function framesFor(topic) {
    if (topic.visual === "two-pointers") return traceTwoPointers();
    if (topic.visual === "binary-search") return traceBinarySearch();
    if (topic.visual === "bubble") return traceBubble();
    if (topic.visual === "sort") return traceSort(modeFor(topic));
    if (topic.visual === "merge") return traceMerge();
    if (topic.visual === "stack" || topic.visual === "queue") return traceStructure(topic.visual);
    if (topic.visual === "linked-list") return traceLinkedList();
    if (topic.visual === "recursion") return traceRecursion();
    if (topic.visual === "window") return traceWindow();
    if (topic.visual === "hash") return traceHash();
    if (topic.visual === "graph") return traceGraph(modeFor(topic));
    throw new Error("Missing DSA animation trace for topic: " + topic.id);
  }

  function codeMarkup(code, activeLine) {
    return code.split("\n").map(function (line, index) {
      const number = index + 1;
      return '<span class="dsa-code-line' + (number === activeLine ? " is-active" : "") + '" data-line="' + number + '"' +
        (number === activeLine ? ' aria-current="true"' : "") + '><span class="dsa-line-number">' + number + '</span>' + esc(line || " ") + '</span>';
    }).join("");
  }

  function barsMarkup(frame) {
    const max = Math.max.apply(null, frame.values.concat([1]));
    const occurrences = {};
    return '<div class="dsa-bars" role="img" aria-label="Array values shown as animated bars">' +
      frame.values.map(function (value, index) {
        const occurrence = occurrences[value] || 0;
        occurrences[value] = occurrence + 1;
        const classes = ["dsa-bar"];
        if (index < (frame.sorted || 0) || frame.sortedFrom !== undefined && index >= frame.sortedFrom) classes.push("is-sorted");
        if (index === frame.minIndex) classes.push("is-minimum");
        if (index === frame.scan) classes.push("is-scanning");
        if (index === frame.keyIndex) classes.push("is-key");
        if (frame.compare && frame.compare.indexOf(index) >= 0) classes.push("is-comparing");
        if (frame.low !== undefined && index >= frame.low && index <= frame.high) classes.push("is-range");
        if (frame.leftPointer === index) classes.push("is-left-pointer");
        if (frame.rightPointer === index) classes.push("is-right-pointer");
        return '<div class="' + classes.join(" ") + '" data-value="' + value + '" data-bar-key="' + value + ":" + occurrence + '" style="--bar-height:' + Math.max(14, value / max * 100) + '%"><span>' + value + '</span><small>' + index + '</small></div>';
      }).join("") + "</div>";
  }

  function graphFrame(frame, mode) {
    const points = [{ x: 45, y: 45 }, { x: 145, y: 45 }, { x: 245, y: 45 }, { x: 145, y: 145 }, { x: 245, y: 145 }, { x: 345, y: 95 }];
    const edges = graphEdges.map(function (edge) {
      const active = frame.edge && frame.edge[0] === edge[0] && frame.edge[1] === edge[1] ||
        frame.edge && frame.edge[0] === edge[1] && frame.edge[1] === edge[0];
      return '<line class="dsa-graph-edge' + (active ? " is-active" : "") + '" x1="' + points[edge[0]].x + '" y1="' + points[edge[0]].y + '" x2="' + points[edge[1]].x + '" y2="' + points[edge[1]].y + '"/>';
    }).join("");
    const nodes = points.map(function (point, index) {
      const visited = frame.visited && frame.visited.indexOf(index) >= 0;
      return '<g class="dsa-graph-node' + (visited ? " is-visited" : "") + (frame.node === index ? " is-current" : "") + '" transform="translate(' + point.x + " " + point.y + ')"><circle r="19"/><text text-anchor="middle" dy=".35em">' + index + "</text></g>";
    }).join("");
    return '<div class="dsa-graph-layout"><svg class="dsa-graph-svg" viewBox="0 0 390 190" role="img" aria-label="Six-node graph traversal diagram">' + edges + nodes + '</svg><div class="dsa-frontier"><div><small>' + (mode === "bfs" ? "QUEUE · FRONT → BACK" : "STACK · BOTTOM → TOP") + '</small><strong>' + esc((frame.frontier || []).join(" → ") || "empty") + '</strong></div><div><small>TRAVERSAL ORDER</small><strong>' + esc((frame.order || []).join(" → ") || "—") + "</strong></div></div></div>";
  }

  function visualMarkup(topic, frame) {
    const mode = modeFor(topic);
    let controls = "";
    if (topic.visual === "sort") controls = '<div class="dsa-mode-switch" aria-label="Choose sorting algorithm"><button type="button" data-dsa-mode="selection"' + (mode === "selection" ? ' aria-pressed="true"' : "") + '>Selection sort</button><button type="button" data-dsa-mode="insertion"' + (mode === "insertion" ? ' aria-pressed="true"' : "") + '>Insertion sort</button></div>';
    if (topic.visual === "graph") controls = '<div class="dsa-mode-switch" aria-label="Choose graph traversal"><button type="button" data-dsa-mode="bfs"' + (mode === "bfs" ? ' aria-pressed="true"' : "") + '>BFS · Queue</button><button type="button" data-dsa-mode="dfs"' + (mode === "dfs" ? ' aria-pressed="true"' : "") + '>DFS · Stack</button></div>';

    let diagram = "";
    if (topic.visual === "two-pointers") {
      diagram = '<div class="dsa-pointer-array">' + frame.values.map(function (value, index) {
        const labels = [];
        if (index === frame.left) labels.push('<b>L</b>');
        if (index === frame.right) labels.push('<b>R</b>');
        return '<div class="dsa-pointer-cell' + (labels.length ? " is-active" : "") + '"><span class="dsa-pointer-label">' + labels.join(" ") + '</span><strong>' + value + '</strong><small>[' + index + ']</small></div>';
      }).join("") + '</div><div class="dsa-window-readouts"><div><small>LIVE SUM</small><strong>' + frame.sum + '</strong></div><div><small>TARGET</small><strong>' + frame.target + '</strong></div><div><small>STATUS</small><strong>' + (frame.found ? "FOUND" : frame.sum < frame.target ? "TOO LOW" : "TOO HIGH") + "</strong></div></div>";
    } else if (topic.visual === "binary-search") {
      diagram = '<div class="dsa-binary-array">' + frame.values.map(function (value, index) {
        const active = frame.low <= frame.high && index >= frame.low && index <= frame.high;
        const markers = [];
        if (index === frame.low) markers.push("LOW");
        if (index === frame.mid) markers.push("MID");
        if (index === frame.high) markers.push("HIGH");
        return '<div class="dsa-binary-cell' + (active ? " is-range" : " is-eliminated") + (index === frame.mid ? " is-mid" : "") + (frame.found && index === frame.mid ? " is-found" : "") + '"><span>' + markers.join(" · ") + '</span><strong>' + value + '</strong><small>[' + index + ']</small></div>';
      }).join("") + '</div><div class="dsa-window-readouts"><div><small>ACTIVE RANGE</small><strong>' + (frame.low <= frame.high ? frame.low + " … " + frame.high : "empty") + '</strong></div><div><small>TARGET</small><strong>' + frame.target + '</strong></div><div><small>CHECK</small><strong>' + (frame.mid === undefined ? "—" : frame.values[frame.mid]) + "</strong></div></div>";
    } else if (topic.visual === "bubble" || topic.visual === "sort") {
      diagram = barsMarkup(frame) + '<p class="dsa-visual-note">' + (topic.visual === "bubble"
        ? 'Sorted suffix <strong>' + (frame.values.length - (frame.sortedFrom === undefined ? frame.values.length : frame.sortedFrom)) + " / " + frame.values.length + "</strong>"
        : 'Sorted prefix <strong>' + (frame.sorted || 0) + " / " + frame.values.length + "</strong>" +
          (frame.key !== undefined ? ' · Key <strong>' + frame.key + "</strong>" + (frame.keyHeld ? " · held aside" : "") : frame.minIndex !== undefined ? ' · Minimum <strong>' + frame.values[frame.minIndex] + "</strong>" : "")) + "</p>";
    } else if (topic.visual === "merge") {
      const halves = frame.phase === "split"
        ? '<div class="dsa-merge-halves"><div><small>LEFT HALF</small><strong>' + esc(frame.values.slice(frame.low, frame.mid + 1).join(" · ")) + '</strong></div><div><small>RIGHT HALF</small><strong>' + esc(frame.values.slice(frame.mid + 1, frame.high + 1).join(" · ")) + "</strong></div></div>"
        : frame.merged && frame.merged.length
          ? '<div class="dsa-merge-halves"><div><small>TEMP · MERGED IN ORDER</small><strong>' + esc(frame.merged.join(" · ")) + "</strong></div></div>"
          : "";
      diagram = '<div class="dsa-merge-range">ACTIVE RANGE <strong>[' + frame.low + "…" + frame.high + "]</strong>" +
        (frame.mid !== undefined ? ' · halves <strong>[' + frame.low + "…" + frame.mid + "]</strong> + <strong>[" + (frame.mid + 1) + "…" + frame.high + "]</strong>" : "") + "</div>" +
        barsMarkup(frame) + halves + '<p class="dsa-visual-note">' + esc(frame.phase === "compare" ? "Left pointer " + frame.leftPointer + " · right pointer " + frame.rightPointer : frame.phase === "split" ? "Divide this range into smaller halves." : "Merged values: [" + (frame.merged || []).join(", ") + "]") + "</p>";
    } else if (topic.visual === "window") {
      diagram = '<div class="dsa-window-array" style="--window-left:' + (frame.start / frame.values.length * 100) + '%;--window-width:' + (3 / frame.values.length * 100) + '%"><span class="dsa-window-highlight" aria-hidden="true"></span>' + frame.values.map(function (value, index) {
        const inside = index >= frame.start && index < frame.start + 3;
        return '<div class="dsa-window-cell' + (inside ? " is-in-window" : "") + (index === frame.outgoing ? " is-outgoing" : "") + (index === frame.incoming ? " is-incoming" : "") + '"><strong>' + value + '</strong><small>[' + index + "]</small></div>";
      }).join("") + '</div><div class="dsa-window-readouts"><div><small>CURRENT SUM</small><strong>' + frame.currentSum + '</strong></div><div><small>MAX SUM</small><strong>' + frame.maxSum + '</strong></div>' +
        (frame.outgoing !== undefined ? '<div><small>OUTGOING −</small><strong>' + frame.values[frame.outgoing] + '</strong></div>' : "") +
        (frame.incoming !== undefined ? '<div><small>INCOMING +</small><strong>' + frame.values[frame.incoming] + "</strong></div>" : "") + "</div>";
    } else if (topic.visual === "hash") {
      const bucketCount = 5;
      diagram = '<div class="dsa-hash-layout"><div class="dsa-hash-array"><small>INPUT · CURRENT</small><div>' + frame.values.map(function (value, index) {
        return '<span class="' + (index === frame.currentIndex ? "is-current" : "") + '">' + value + "</span>";
      }).join("") + '</div><p>' + (frame.key !== undefined ? "hash(" + frame.key + ") → bucket " + frame.hashBucket + " · " + frame.lookup.toUpperCase() : "Average lookup · O(1)") + '</p></div><div class="dsa-hash-buckets">' +
        Array.from({ length: bucketCount }, function (_, index) {
          const entries = Object.keys(frame.buckets || {}).filter(function (key) { return Number(key) % bucketCount === index; });
          return '<div class="dsa-hash-bucket' + (frame.hashBucket === index ? " is-active" : "") + '"><small>BUCKET ' + index + '</small><strong>' + (entries.length ? entries.map(function (key) { return "[" + key + " → " + frame.buckets[key] + "]"; }).join(" · ") : "—") + "</strong></div>";
        }).join("") + "</div></div>";
    } else if (topic.visual === "stack") {
      diagram = '<div class="dsa-structure-stage dsa-stack-stage"><div class="dsa-stack-top">TOP <span>↓</span></div><div class="dsa-stack-items">' +
        (frame.action === "pop" ? '<div class="dsa-structure-item is-exiting">' + frame.value + '</div>' : "") +
        frame.items.slice().reverse().map(function (value, index) { return '<div class="dsa-structure-item' + (index === 0 && frame.action === "push" ? " is-entering" : "") + '">' + value + '</div>'; }).join("") +
        (frame.items.length ? "" : '<span class="dsa-structure-empty">empty</span>') + '</div></div><p class="dsa-visual-note">Last in, first out · ' + (frame.action ? esc(frame.action.toUpperCase() + " " + frame.value) : "ready") + "</p>";
    } else if (topic.visual === "queue") {
      diagram = '<div class="dsa-queue-stage"><div class="dsa-queue-track">' + (frame.action === "dequeue" ? '<div class="dsa-structure-item is-exiting">' + frame.value + '</div>' : "") + frame.items.map(function (value, index) {
        return '<div class="dsa-structure-item' + (index === frame.items.length - 1 && frame.action === "enqueue" ? " is-entering" : "") + '">' + value + '</div>';
      }).join("") + (frame.items.length ? "" : '<span class="dsa-structure-empty">empty</span>') + '</div><div class="dsa-queue-labels"><span>FRONT ←</span><span>→ REAR</span></div></div><p class="dsa-visual-note">First in, first out · ' + (frame.action ? esc(frame.action.toUpperCase() + " " + frame.value) : "ready") + "</p>";
    } else if (topic.visual === "linked-list") {
      diagram = '<div class="dsa-linked-stage"><span class="dsa-head-label">HEAD</span>' + frame.values.map(function (value, index) {
        return '<div class="dsa-linked-node-wrap"><div class="dsa-linked-node' + (index === frame.current ? " is-current" : index < frame.current ? " is-visited" : "") + '"><strong>' + value + '</strong><small>next</small></div>' +
          (index < frame.values.length - 1 ? '<span class="dsa-linked-arrow">→</span>' : '<span class="dsa-linked-null">nullptr</span>') +
          (index === frame.current ? '<small class="dsa-curr-label">curr</small>' : "") + "</div>";
      }).join("") + '</div><p class="dsa-visual-note">target = <strong>' + frame.target + '</strong> · ' + (frame.found ? "node found" : "follow next") + "</p>";
    } else if (topic.visual === "recursion") {
      diagram = '<div class="dsa-call-stack">' + (frame.stack.length ? frame.stack.map(function (call, index) {
        return '<div class="dsa-call-frame' + (index === frame.stack.length - 1 ? " is-current" : "") + '"><strong>factorial(' + call.n + ')</strong><small>' + esc(call.waiting) + '</small></div>';
      }).join("") : '<span class="dsa-structure-empty">Call stack empty</span>') + '</div><div class="dsa-window-readouts"><div><small>RETURNING FRAME</small><strong>' + (frame.returning ? "factorial(" + frame.returning + ")" : "—") + '</strong></div><div><small>RETURN VALUE</small><strong>' + (frame.returned === undefined ? "waiting" : frame.returned) + "</strong></div></div>";
    } else if (topic.visual === "graph") diagram = graphFrame(frame, mode);
    const headings = {
      "two-pointers": "L + R · target sum", "binary-search": "Active sorted range",
      bubble: "Adjacent comparisons · bubbling", sort: "Sorted prefix",
      merge: "Divide, then merge", stack: "Push and pop from TOP", queue: "Enqueue at REAR · dequeue at FRONT",
      "linked-list": "Follow each next pointer", recursion: "Calls grow, then unwind",
      window: "Fixed-size window · k = 3", hash: "Hash buckets · illustrative view", graph: "Visited nodes and frontier"
    };
    return '<section class="dsa-visual-panel"><div class="dsa-visual-heading"><div><p class="eyebrow">LIVE ALGORITHM TRACE</p><h3>' + esc(headings[topic.visual] || "Algorithm trace") + '</h3></div>' + controls + '</div>' + diagram + "</section>";
  }

  function chapterNavMarkup(topic) {
    const filtered = topics.filter(function (item) {
      const matchesCategory = activeFilter === "All topics" || item.category === activeFilter;
      const matchesSearch = !searchQuery || item.title.toLowerCase().indexOf(searchQuery) >= 0 || item.category.toLowerCase().indexOf(searchQuery) >= 0;
      return matchesCategory && matchesSearch;
    });
    return '<div class="dsa-browse-tools"><label class="dsa-topic-search"><span aria-hidden="true">⌕</span><input type="search" data-dsa-search aria-label="Search DSA topics" placeholder="Find a chapter..." value="' + esc(searchQuery) + '"></label>' +
      '<label class="dsa-category-filter"><span class="sr-only">Filter DSA topics by category</span><select data-dsa-category>' +
      categories.map(function (category) { return '<option value="' + esc(category) + '"' + (activeFilter === category ? " selected" : "") + ">" + esc(category) + "</option>"; }).join("") +
      '</select></label></div><div class="dsa-topic-list">' + filtered.map(function (item) {
        const index = topics.indexOf(item);
        const active = item.id === topic.id;
        return '<button class="dsa-topic-link' + (active ? " active" : "") + '" type="button" data-dsa-topic="' + item.id + '"' +
          (active ? ' aria-current="page"' : "") + '><span>' + String(index + 1).padStart(2, "0") + '</span><span class="dsa-topic-label">' + esc(item.title) + '</span><small>' + esc(item.difficulty) + "</small></button>";
      }).join("") + (filtered.length ? "" : '<p class="dsa-no-topics">No chapters match this filter.</p>') + "</div>";
  }

  function render() {
    const nav = document.getElementById("dsa-topic-nav");
    const content = document.getElementById("dsa-guide-content");
    if (!nav || !content) return;
    const topic = topics.find(function (item) { return item.id === activeTopicId; }) || topics[0];
    activeTopicId = topic.id;
    const frames = framesFor(topic);
    activeStep = Math.max(0, Math.min(activeStep, frames.length - 1));
    const frame = frames[activeStep];
    const code = codeFor(topic, modeFor(topic));
    const previousBars = new Map(Array.from(content.querySelectorAll(".dsa-bar")).map(function (bar) {
      const rect = bar.getBoundingClientRect();
      return [bar.dataset.barKey, { left: rect.left, height: rect.height }];
    }));
    const previousWindow = content.querySelector(".dsa-window-highlight");
    const previousWindowLeft = previousWindow ? previousWindow.getBoundingClientRect().left : null;
    nav.innerHTML = chapterNavMarkup(topic);
    const codeLanguage = "C++ example";
    const visual = visualMarkup(topic, frame);
    const controls = '<div class="dsa-playback-controls"><button class="button button-primary" type="button" data-dsa-play>' + (playTimer ? "Pause" : "Play") + '</button>' +
        '<button class="button button-secondary" type="button" data-dsa-step="-1"' + (activeStep === 0 ? " disabled" : "") + '>Prev</button>' +
        '<button class="button button-secondary" type="button" data-dsa-step="1"' + (activeStep === frames.length - 1 ? " disabled" : "") + '>Next</button>' +
        '<button class="button button-secondary" type="button" data-dsa-reset>Reset</button>' +
        '<label class="dsa-speed-control">Speed<select data-dsa-speed aria-label="Animation speed"><option value="1800"' + (speed === 1800 ? " selected" : "") + '>0.5x</option><option value="900"' + (speed === 900 ? " selected" : "") + '>1x</option><option value="450"' + (speed === 450 ? " selected" : "") + '>2x</option></select></label>' +
        '<span class="dsa-step-count">STEP ' + (activeStep + 1) + " / " + frames.length + "</span></div>"
    const stepText = frame.explanation;
    const state = visual;
    content.innerHTML = '<article class="panel dsa-book"><p class="eyebrow">CHAPTER ' + String(topics.indexOf(topic) + 1).padStart(2, "0") + " · " + esc(topic.category.toUpperCase()) + '</p>' +
      '<h2>' + esc(topic.title) + '</h2><p class="dsa-intro">' + esc(topic.intro) + '</p><div class="dsa-content-grid"><section class="dsa-example"><div class="dsa-code-heading"><h3>' + codeLanguage + '</h3>' +
      '<button class="small-button dsa-debugger-button" type="button" data-dsa-debugger>Try in Debugger →</button></div><pre class="dsa-code"><code>' + codeMarkup(code, frame.line) + '</code></pre></section>' +
      '<aside class="dsa-complexity"><h3>Complexity</h3><div><span>Time</span><strong>' + esc(topic.time) + '</strong></div><div><span>Extra space</span><strong>' + esc(topic.space) + '</strong></div><div><span>Difficulty</span><strong>' + esc(topic.difficulty) + '</strong></div></aside></div>' +
      '<section class="dsa-walkthrough"><div class="dsa-walkthrough-heading"><div><p class="eyebrow">STEP-BY-STEP TRACE</p><h3>' + (topic.visual ? "Follow the algorithm" : "Follow the state") + '</h3></div>' +
      '</div><div class="dsa-step-card" aria-live="polite">' +
      state + '<p class="dsa-explanation">' + esc(stepText) + "</p></div>" + controls + "</section></article>";
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      content.querySelectorAll(".dsa-bar").forEach(function (bar) {
        if (typeof bar.animate !== "function") return;
        const rect = bar.getBoundingClientRect();
        const previous = previousBars.get(bar.dataset.barKey);
        const keyframes = previous
          ? [{ transform: "translateX(" + (previous.left - rect.left) + "px)", height: previous.height + "px" }, { transform: "translateX(0)", height: rect.height + "px" }]
          : [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }];
        bar.animate(keyframes, { duration: previous ? 380 : 260, easing: "ease-out" });
      });
      const windowHighlight = content.querySelector(".dsa-window-highlight");
      if (windowHighlight && typeof windowHighlight.animate === "function") {
        const currentLeft = windowHighlight.getBoundingClientRect().left;
        const keyframes = previousWindowLeft === null
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ transform: "translateX(" + (previousWindowLeft - currentLeft) + "px)" }, { transform: "translateX(0)" }];
        windowHighlight.animate(keyframes, { duration: 380, easing: "ease-out" });
      }
    }
  }

  function stopPlayback() {
    if (playTimer !== null) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
  }

  function startPlayback() {
    const topic = topics.find(function (item) { return item.id === activeTopicId; });
    if (!topic || activeStep >= framesFor(topic).length - 1) return;
    stopPlayback();
    playTimer = window.setInterval(function () {
      const currentTopic = topics.find(function (item) { return item.id === activeTopicId; });
      if (!currentTopic) { stopPlayback(); return; }
      const frames = framesFor(currentTopic);
      if (activeStep >= frames.length - 1) {
        stopPlayback();
        render();
        return;
      }
      activeStep += 1;
      render();
      if (activeStep >= frames.length - 1) {
        stopPlayback();
        render();
      }
    }, speed);
    render();
  }

  function load(topicId) {
    if (topicId && topics.some(function (topic) { return topic.id === topicId; })) {
      stopPlayback();
      activeTopicId = topicId;
      const topic = topics.find(function (item) { return item.id === topicId; });
      activeMode = topic.visual === "sort" ? "selection" : topic.visual === "graph" ? "bfs" : "";
      activeStep = 0;
    }
    render();
  }

  document.addEventListener("input", function (event) {
    if (!event.target.matches("[data-dsa-search]")) return;
    stopPlayback();
    searchQuery = event.target.value.trim().toLowerCase();
    render();
    const input = document.querySelector("[data-dsa-search]");
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });

  document.addEventListener("change", function (event) {
    if (event.target.matches("[data-dsa-category]")) {
      stopPlayback();
      activeFilter = event.target.value;
      render();
    } else if (event.target.matches("[data-dsa-speed]")) {
      speed = Number(event.target.value);
      if (playTimer) startPlayback();
    }
  });

  document.addEventListener("click", function (event) {
    const topicButton = event.target.closest("[data-dsa-topic]");
    if (topicButton) {
      stopPlayback();
      activeTopicId = topicButton.dataset.dsaTopic;
      const topic = topics.find(function (item) { return item.id === activeTopicId; });
      activeMode = topic.visual === "sort" ? "selection" : topic.visual === "graph" ? "bfs" : "";
      activeStep = 0;
      render();
      return;
    }
    const modeButton = event.target.closest("[data-dsa-mode]");
    if (modeButton) {
      stopPlayback();
      activeMode = modeButton.dataset.dsaMode;
      activeStep = 0;
      render();
      return;
    }
    if (event.target.closest("[data-dsa-play]")) {
      if (playTimer) { stopPlayback(); render(); }
      else startPlayback();
      return;
    }
    if (event.target.closest("[data-dsa-reset]")) {
      stopPlayback();
      activeStep = 0;
      render();
      return;
    }
    const stepButton = event.target.closest("[data-dsa-step]");
    if (stepButton && !stepButton.disabled) {
      stopPlayback();
      const topic = topics.find(function (item) { return item.id === activeTopicId; });
      const frames = framesFor(topic);
      activeStep = Math.max(0, Math.min(frames.length - 1, activeStep + Number(stepButton.dataset.dsaStep)));
      render();
      return;
    }
    if (event.target.closest("[data-dsa-debugger]")) {
      const topic = topics.find(function (item) { return item.id === activeTopicId; });
      const editor = document.getElementById("debug-code");
      const language = document.getElementById("debug-language");
      if (!editor || !language) {
        if (window.BugNexToast) window.BugNexToast("The debugger editor is unavailable.", "warning");
        return;
      }
      editor.value = codeFor(topic, modeFor(topic));
      language.value = "cpp";
      editor.dispatchEvent(new Event("input", { bubbles: true }));
      language.dispatchEvent(new Event("change", { bubbles: true }));
      window.location.hash = "debugger";
    }
  });

  window.addEventListener("hashchange", function () {
    if (window.location.hash.slice(1).split("?")[0] !== "dsa-guide") stopPlayback();
  });

  window.BugNexDsaGuide = { load: load };
})();
