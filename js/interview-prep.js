(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const categories = [
    "C Programming", "C++ Programming", "Python", "Java",
    "Data Structures and Algorithms", "Object-Oriented Programming", "Programming Fundamentals"
  ];
  const q = function (category, difficulty, type, question, options, correct, hint, explanation, model) {
    return { id: category.toLowerCase().replace(/[^a-z]+/g, "-") + "-" + difficulty.toLowerCase() + "-" + questions.length,
      category: category, difficulty: difficulty, type: type, question: question, options: options,
      correct: correct, hint: hint, explanation: explanation, model: model };
  };
  const questions = [];
  function add(category, difficulty, type, question, options, correct, hint, explanation, model) {
    questions.push(q(category, difficulty, type, question, options, correct, hint, explanation, model));
  }
  add("C Programming", "Beginner", "mcq", "What does sizeof(array) / sizeof(array[0]) give when array is an actual local C array?", ["The number of elements", "The number of bytes in one element", "The last valid index", "The array's address"], 0, "Divide total storage by the size of one element.", "The total byte size divided by the first element's byte size gives the element count. This does not work after the array has decayed to a pointer parameter.", "Use sizeof(array) / sizeof(array[0]) only where array is still an array object; pass its length separately to functions.");
  add("C Programming", "Intermediate", "written", "Why must scanf(\"%d\", ...) receive an int pointer rather than the int value?", [], null, "scanf writes input into caller-owned storage.", "Variadic arguments do not carry destination metadata; the conversion specifier tells scanf what pointer type to read. Passing an int instead of int* makes it interpret an integer as an address, which is undefined behavior.", "Pass &value for an int and check scanf's return count before using the value.");
  add("C Programming", "Advanced", "mcq", "What is the status of signed integer overflow in standard C?", ["It wraps modulo 2^N", "It is undefined behavior", "It always throws an exception", "It saturates at INT_MAX"], 1, "Do not assume the machine's observed wraparound is guaranteed by the language.", "Signed overflow is undefined behavior in C. The compiler may optimize under the assumption that it never happens; use checked arithmetic or a type/range that safely holds the result.", "Derive bounds for intermediate results and validate operands before arithmetic.");
  add("C++ Programming", "Beginner", "mcq", "Which standard container grows automatically and provides indexed access?", ["std::vector", "std::array", "std::span", "std::pair"], 0, "One option owns a resizable sequence.", "std::vector owns contiguous elements and can grow as elements are added. std::array has fixed size, std::span is a non-owning view, and std::pair holds two values.", "Use std::vector<T> for a dynamically sized sequence; prefer std::array<T, N> for a fixed-size one.");
  add("C++ Programming", "Intermediate", "written", "Explain why returning a reference to a local variable is unsafe.", [], null, "Think about the local variable's lifetime after the function returns.", "A local automatic object is destroyed when its function returns. A returned reference then refers to an object whose lifetime has ended, so using it is undefined behavior.", "Return by value, or return a reference only to an object whose lifetime is guaranteed to outlast the reference.");
  add("C++ Programming", "Advanced", "mcq", "What does std::move(x) do by itself?", ["Moves x immediately", "Casts x to an xvalue so move-aware overloads may be selected", "Copies x into a new object", "Destroys x"], 1, "It is a cast-like utility, not the operation that transfers resources.", "std::move produces an xvalue expression. A selected constructor or assignment operator may then move resources; the object's state depends on that operation.", "Use std::move when the value is no longer needed, and inspect the receiving operation's semantics.");
  add("Python", "Beginner", "mcq", "What values does list(range(2, 6)) contain?", ["[2, 3, 4, 5]", "[2, 3, 4, 5, 6]", "[1, 2, 3, 4, 5]", "[3, 4, 5, 6]"], 0, "The stop argument is excluded.", "range(start, stop) includes start and stops before stop, so the final value here is 5.", "Remember that the stop bound is exclusive; use range(len(items)) for valid list indices.");
  add("Python", "Intermediate", "written", "Why can a mutable default argument such as def add(x, items=[]) cause surprising results?", [], null, "Ask when Python evaluates the default expression.", "Default expressions are evaluated once when the function is defined. The same list is therefore reused across calls and mutations persist.", "Use None as the default and create a fresh list inside the function.");
  add("Python", "Advanced", "mcq", "What does a generator expression mainly provide?", ["A list that is always computed eagerly", "A lazy iterator that yields values as requested", "A function with global scope", "A thread-safe collection"], 1, "Values are produced on iteration rather than collected immediately.", "A generator expression creates an iterator that computes items on demand, often reducing peak memory. It is generally consumed once.", "Use a generator when streaming or composing one-pass processing; materialize it if repeated traversal is needed.");
  add("Java", "Beginner", "mcq", "How should two Java String values be compared by their text?", ["left == right", "left.equals(right)", "left = right", "left.compare(right)"], 1, "One method compares object content.", "For String content equality, use equals. == checks whether both references point to the same object.", "Use left.equals(right), or Objects.equals(left, right) when left may be null.");
  add("Java", "Intermediate", "written", "What is the difference between an interface and an abstract class in Java?", [], null, "Consider multiple implementation, state, and constructors.", "A class can implement multiple interfaces but extend only one class. An abstract class can hold instance state and constructors; interfaces can declare contracts and provide default/static methods, with their own language rules.", "Choose an interface for a capability/contract across unrelated types; use an abstract class for shared base state or implementation.");
  add("Java", "Advanced", "mcq", "What does the Java Memory Model's happens-before relation establish?", ["A total order over every instruction", "Visibility and ordering guarantees between actions", "That every shared variable is atomic", "That threads run in source order"], 1, "It is a relation used to reason about inter-thread visibility.", "Happens-before provides ordering and visibility guarantees for certain synchronization relationships; it is not a global instruction order and does not make all data races safe.", "Use synchronization primitives such as volatile, locks, or concurrent utilities with a documented memory guarantee.");
  add("Data Structures and Algorithms", "Beginner", "mcq", "What is the time complexity of reading an array element by a valid index?", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 0, "The address is computed directly from the base and index.", "Array elements occupy contiguous positions, so indexed access uses address arithmetic and takes constant time under the usual model.", "Distinguish indexed access from searching for a value, which may take O(n) in an unsorted array.");
  add("Data Structures and Algorithms", "Intermediate", "written", "Why does binary search require a sorted sequence, and what is its time complexity?", [], null, "Each comparison discards half of the remaining candidates.", "Sorted order lets the comparison prove which half cannot contain the target. Repeated halving takes O(log n) comparisons; applying it to unsorted data can discard the correct answer.", "Verify the ordering invariant first, then maintain correct inclusive/exclusive search bounds.");
  add("Data Structures and Algorithms", "Advanced", "mcq", "With adjacency lists, what is BFS time complexity in a graph with V vertices and E edges?", ["O(V + E)", "O(V²) always", "O(E log V)", "O(log V)"], 0, "Each vertex and each adjacency entry is processed at most a constant number of times.", "BFS with a queue and visited set scans each vertex and edge at most once, giving O(V + E).", "Include the graph representation when stating complexity; an adjacency matrix changes edge scanning cost.");
  add("Object-Oriented Programming", "Beginner", "mcq", "What is encapsulation?", ["Combining data and operations while controlling access", "Copying a class into another file", "Calling a method recursively", "Converting source to machine code"], 0, "It concerns the boundary and access to an object's state.", "Encapsulation groups state with behavior and exposes a controlled interface, helping preserve invariants.", "Keep fields private when appropriate and expose operations that maintain valid object state.");
  add("Object-Oriented Programming", "Intermediate", "written", "Explain the difference between overriding and overloading.", [], null, "Compare same signature in a subtype with different parameter lists.", "Overriding supplies a subtype implementation of an inherited method signature and supports runtime dispatch. Overloading uses the same method name with different parameter lists and is resolved using the call's types.", "Use @Override in Java to catch signature mistakes; avoid overload sets that make calls ambiguous.");
  add("Object-Oriented Programming", "Advanced", "mcq", "Which design principle says high-level modules should depend on abstractions rather than concrete details?", ["Single Responsibility Principle", "Dependency Inversion Principle", "Open/Closed Principle", "Liskov Substitution Principle"], 1, "It is the 'D' in SOLID.", "Dependency Inversion separates policy from implementation details through abstractions, reducing coupling and making substitution/testing easier.", "Inject dependencies through interfaces or other stable abstractions rather than constructing concrete collaborators throughout high-level code.");
  add("Programming Fundamentals", "Beginner", "mcq", "In a typical expression, what does the assignment operator do?", ["Compares two values", "Stores a value in a variable", "Declares a function", "Stops a loop"], 1, "It changes a variable's stored value.", "Assignment stores or binds a value; equality comparison uses a different operator in most of these languages.", "Read operators carefully and trace a variable before and after each assignment.");
  add("Programming Fundamentals", "Intermediate", "written", "What is the difference between a syntax error and a logic error?", [], null, "One prevents parsing/compilation; the other may still run.", "A syntax error violates language grammar and is generally rejected before normal execution. A logic error is valid code that computes or chooses the wrong result.", "Use compiler/interpreter diagnostics for syntax issues and tests, invariants, and tracing for logic issues.");
  add("Programming Fundamentals", "Advanced", "mcq", "What is a loop invariant used for?", ["To prove a property remains true across iterations", "To speed up every loop automatically", "To allocate an array", "To prevent function calls"], 0, "It is a reasoning property checked before and after each iteration.", "A loop invariant is a property established before the loop and preserved by each iteration; combined with termination, it helps prove correctness.", "State initialization, preservation, and termination arguments when reasoning about an algorithm.");

  const STORAGE = "bugnex-interview-results";
  const INCORRECT = "bugnex-interview-incorrect";
  let session = [];
  let cursor = 0;
  let score = 0;
  let locked = false;
  let seconds = 90;
  let timer = null;
  let hintVisible = false;
  let results = readStored(STORAGE, []);

  function readStored(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return Array.isArray(value) ? value : fallback;
    } catch (error) {
      setStatus("Saved practice data could not be read: " + error.message, true);
      return fallback;
    }
  }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }
  function selectedQuestions() {
    const category = $("#interview-category").value;
    const difficulty = $("#interview-difficulty").value;
    const onlyIncorrect = $("#interview-review-incorrect").checked;
    const incorrectIds = readStored(INCORRECT, []);
    let pool = questions.filter(function (item) {
      return (category === "all" || item.category === category) &&
        (difficulty === "all" || item.difficulty === difficulty) &&
        (!onlyIncorrect || incorrectIds.indexOf(item.id) >= 0);
    });
    if ($("#interview-random").checked) pool = pool.sort(function () { return Math.random() - 0.5; });
    const count = $("#interview-count").value;
    if (count !== "all") pool = pool.slice(0, Number(count));
    return pool;
  }
  function setStatus(message, isError) {
    const status = $("#interview-status");
    status.textContent = message;
    status.className = "interview-status" + (isError ? " error" : "");
  }
  function persistAttempt() {
    const attempt = {
      category: $("#interview-category").value === "all" ? "Mixed interview practice" : $("#interview-category").value,
      difficulty: $("#interview-difficulty").value,
      total_questions: session.length,
      correct_answers: score,
      score: session.length ? Math.round(score / session.length * 100) : 0,
      completed_at: new Date().toISOString()
    };
    try {
      const attempts = readStored(STORAGE, []);
      attempts.unshift(attempt);
      results = attempts.slice(0, 100);
      localStorage.setItem(STORAGE, JSON.stringify(results));
      const quizAttempts = readStored("bugnex-quiz-attempts", []);
      quizAttempts.unshift(attempt);
      localStorage.setItem("bugnex-quiz-attempts", JSON.stringify(quizAttempts.slice(0, 100)));
      window.dispatchEvent(new CustomEvent("bugnex-local-activity-updated"));
      setStatus("Result saved in this browser.", false);
    } catch (error) {
      setStatus("The result could not be saved: " + error.message, true);
    }
  }
  function markIncorrect(item) {
    const incorrect = readStored(INCORRECT, []);
    if (incorrect.indexOf(item.id) < 0) incorrect.push(item.id);
    try { localStorage.setItem(INCORRECT, JSON.stringify(incorrect)); }
    catch (error) { setStatus("Incorrect-answer review could not be saved: " + error.message, true); }
  }
  function markCorrect(item) {
    const incorrect = readStored(INCORRECT, []).filter(function (id) { return id !== item.id; });
    try { localStorage.setItem(INCORRECT, JSON.stringify(incorrect)); }
    catch (error) { setStatus("Review progress could not be saved: " + error.message, true); }
  }
  function stopTimer() { window.clearInterval(timer); timer = null; }
  function startTimer() {
    stopTimer();
    seconds = 90;
    $("#interview-timer").textContent = "01:30";
    timer = window.setInterval(function () {
      seconds -= 1;
      $("#interview-timer").textContent = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
      if (seconds <= 0) {
        stopTimer();
        if (!locked) submitAnswer(false, true);
      }
    }, 1000);
  }
  function begin() {
    session = selectedQuestions();
    cursor = 0;
    score = 0;
    locked = false;
    $("#interview-progress-panel").classList.toggle("hidden", !session.length);
    $("#interview-question").classList.toggle("hidden", !session.length);
    if (!session.length) {
      setStatus("No questions match those filters. Change category or difficulty, or clear review-incorrect mode.", true);
      return;
    }
    setStatus(session.length + " question(s) ready. Written answers are self-assessed; no automated text grading is used.", false);
    renderQuestion();
  }
  function renderQuestion() {
    stopTimer();
    if (cursor >= session.length) {
      finish();
      return;
    }
    locked = false;
    hintVisible = false;
    const item = session[cursor];
    $("#interview-progress").style.width = Math.round(cursor / session.length * 100) + "%";
    $("#interview-progress-label").textContent = "Question " + (cursor + 1) + " of " + session.length;
    $("#interview-score").textContent = score + " correct";
    $("#interview-question-content").innerHTML =
      '<div class="interview-question-meta"><span>' + esc(item.category) + '</span><span>' + esc(item.difficulty) + '</span><span>' + (item.type === "mcq" ? "Multiple choice" : "Written answer") + '</span></div>' +
      '<h2>' + esc(item.question) + '</h2>' +
      (item.type === "mcq" ? '<div class="interview-options">' + item.options.map(function (option, index) {
        return '<button class="interview-option" type="button" data-option="' + index + '"><span>' + String.fromCharCode(65 + index) + '</span>' + esc(option) + '</button>';
      }).join("") + '</div>' : '<label class="interview-answer-label" for="interview-written-answer">Your answer<textarea id="interview-written-answer" rows="4" placeholder="Write your reasoning, not just a keyword..."></textarea></label><div class="interview-written-actions"><button class="button button-secondary" id="interview-show-model" type="button">Show model answer</button><button class="small-button hidden" id="interview-self-correct" data-self-grade="correct" type="button">I understood it</button><button class="small-button hidden" id="interview-self-wrong" data-self-grade="wrong" type="button">Review this again</button></div><div id="interview-model" class="interview-model hidden"></div>') +
      '<button class="small-button interview-hint-button" id="interview-hint" type="button">Show hint</button><p class="interview-hint hidden" id="interview-hint-text">' + esc(item.hint) + '</p><div id="interview-feedback" aria-live="polite"></div>';
    $("#interview-next").classList.add("hidden");
    $("#interview-next").textContent = cursor === session.length - 1 ? "Finish practice" : "Next question";
    $("#interview-next").disabled = true;
    startTimer();
    $("#interview-question-content").querySelectorAll("[data-option]").forEach(function (button) {
      button.addEventListener("click", function () { submitAnswer(Number(button.dataset.option) === item.correct, false, Number(button.dataset.option)); });
    });
    const hintButton = $("#interview-hint");
    if (hintButton) hintButton.addEventListener("click", function () {
      hintVisible = !hintVisible;
      $("#interview-hint-text").classList.toggle("hidden", !hintVisible);
      hintButton.textContent = hintVisible ? "Hide hint" : "Show hint";
    });
    const showModel = $("#interview-show-model");
    if (showModel) showModel.addEventListener("click", function () {
      if (!$("#interview-written-answer").value.trim()) {
        setStatus("Write your own answer before revealing the model answer.", true);
        return;
      }
      $("#interview-model").textContent = item.model;
      $("#interview-model").classList.remove("hidden");
      $("#interview-self-correct").classList.remove("hidden");
      $("#interview-self-wrong").classList.remove("hidden");
      showModel.disabled = true;
    });
    ["correct", "wrong"].forEach(function (grade) {
      const button = $("#interview-self-" + grade);
      if (button) button.addEventListener("click", function () { submitAnswer(grade === "correct", false); });
    });
  }
  function submitAnswer(correct, timedOut, selected) {
    if (locked) return;
    locked = true;
    stopTimer();
    const item = session[cursor];
    if (correct) {
      score += 1;
      markCorrect(item);
    } else markIncorrect(item);
    if (item.type === "mcq") {
      $("#interview-question-content").querySelectorAll("[data-option]").forEach(function (button) {
        button.disabled = true;
        const answer = Number(button.dataset.option);
        if (answer === item.correct) button.classList.add("answer-correct");
        else if (answer === selected) button.classList.add("answer-wrong");
      });
    }
    const feedback = $("#interview-feedback");
    feedback.innerHTML = '<div class="interview-feedback ' + (correct ? "correct" : "incorrect") + '"><strong>' +
      (timedOut ? "Time is up." : correct ? "Correct." : item.type === "written" ? "Marked for review." : "Not quite.") +
      '</strong><p>' + esc(item.explanation) + '</p>' + (item.type === "written" ? '<p class="interview-model-text"><strong>Model answer:</strong> ' + esc(item.model) + '</p>' : "") + '</div>';
    $("#interview-next").classList.remove("hidden");
    $("#interview-next").disabled = false;
    $("#interview-score").textContent = score + " correct";
    $("#interview-next").focus();
  }
  function finish() {
    stopTimer();
    $("#interview-progress").style.width = "100%";
    $("#interview-question-content").innerHTML = '<div class="interview-complete"><span class="stat-icon cyan">✓</span><h2>Practice complete</h2><p>You answered ' + score + " of " + session.length + " questions correctly (" + Math.round(score / session.length * 100) + "%).</p><p>Written answers were self-assessed. Review missed questions from the filters before trying again.</p></div>";
    $("#interview-progress-label").textContent = session.length + " of " + session.length + " completed";
    $("#interview-next").classList.add("hidden");
    persistAttempt();
    renderHistory();
  }
  function renderHistory() {
    const rows = readStored(STORAGE, []);
    $("#interview-history").innerHTML = rows.length ? rows.slice(0, 8).map(function (row) {
      return '<div class="interview-history-row"><span>' + esc(row.category) + '</span><strong>' + esc(row.score) + '%</strong><small>' + esc(new Date(row.completed_at).toLocaleString()) + '</small></div>';
    }).join("") : '<p class="flow-empty">Your saved attempts will appear here.</p>';
  }
  $("#interview-start").addEventListener("click", begin);
  $("#interview-next").addEventListener("click", function () { if (!locked) return; cursor += 1; renderQuestion(); });
  $("#interview-clear-review").addEventListener("click", function () {
    try {
      localStorage.removeItem(INCORRECT);
      $("#interview-review-incorrect").checked = false;
      setStatus("Incorrect-answer list cleared.", false);
    } catch (error) { setStatus("Could not clear review progress: " + error.message, true); }
  });
  window.addEventListener("beforeunload", stopTimer);
  window.BugNexInterview = { load: renderHistory, questions: questions };
  $("#interview-category").innerHTML = '<option value="all">All categories</option>' + categories.map(function (category) {
    return '<option value="' + esc(category) + '">' + esc(category) + '</option>';
  }).join("");
  renderHistory();
})();
