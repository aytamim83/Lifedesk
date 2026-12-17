/* Local pattern checks and structure explanations; this module never runs source code. */
(function () {
  const labels = { c: "C", cpp: "C++", python: "Python", java: "Java" };

  const levelOrder = { beginner: 0, intermediate: 1, advanced: 2, professional: 3 };
  const deepExplanations = {
    "Missing colon": {
      diagnosis: "Python stopped because this line starts a block but does not end with a colon.",
      concept: "A colon marks the header/body boundary. The indented lines after it form the body of the if, loop, or function.",
      fix: "Add a colon to this header, then keep the block body indented beneath it.",
      bn: ["এই লাইনে block শুরু হয়েছে, কিন্তু শেষে colon না থাকায় Python থেমেছে।", "Colon header ও body-এর সীমানা চিহ্নিত করে। এর পরের indented লাইনগুলো if, loop বা function-এর body হয়।", "এই header-এর শেষে colon দিন এবং body-কে indent করে রাখুন।"]
    },
    "Possible Python 2 print syntax": {
      diagnosis: "This looks like Python 2 print syntax, but the selected runner uses Python 3.",
      concept: "In Python 3, print is a function call. Function arguments must be enclosed in parentheses.",
      fix: "Wrap the value being printed in parentheses.",
      bn: ["এটি Python 2-এর print syntax-এর মতো, কিন্তু এখানে Python 3 ব্যবহৃত হচ্ছে।", "Python 3-এ print একটি function call। Function-এর argument parentheses-এর মধ্যে দিতে হয়।", "যে value দেখাবেন, সেটিকে parentheses-এর মধ্যে রাখুন।"]
    },
    "Assignment in condition": {
      diagnosis: "This condition assigns a value instead of comparing two values.",
      concept: "In Python, = stores a value and == tests equality. A condition must produce a true/false result.",
      fix: "If you intended a comparison, replace the assignment with == and check that the compared values are the ones you want.",
      bn: ["এই condition-এ দুটি value তুলনা না করে একটি value assign করা হচ্ছে।", "Python-এ = value সংরক্ষণ করে, আর == সমতা পরীক্ষা করে। Condition-এর ফল true বা false হতে হয়।", "তুলনা করতে চাইলে =-এর বদলে == দিন এবং কোন value তুলনা হচ্ছে যাচাই করুন।"]
    },
    "Possible assignment in condition": {
      diagnosis: "A single = inside this condition changes a variable; it does not test equality.",
      concept: "In C, C++, and Java, assignment is an expression and can affect the condition's result. Equality comparison uses ==.",
      fix: "If equality was intended, change this operator to ==. If assignment was intentional, make that choice explicit and review the resulting condition.",
      bn: ["এই condition-এর একটি = variable-এর মান বদলায়; এটি সমতা পরীক্ষা করে না।", "C, C++ ও Java-তে assignment একটি expression এবং condition-এর ফল বদলাতে পারে। সমতা তুলনায় == লাগে।", "সমতা বোঝালে operator-টি == করুন। Assignment ইচ্ছাকৃত হলে condition-এর ফল আলাদাভাবে যাচাই করুন।"]
    },
    "Possible off-by-one loop": {
      diagnosis: "This loop may run one time too many for a zero-based array or a count of n items.",
      concept: "An array of length n has indices 0 through n - 1. A <= n test also allows n, which is outside that range.",
      fix: "Compare against the item count with <, or prove that the inclusive upper bound is valid for this loop.",
      bn: ["শূন্য-ভিত্তিক array বা nটি item-এর ক্ষেত্রে loopটি একবার বেশি চলতে পারে।", "দৈর্ঘ্য n হলে array index 0 থেকে n - 1। <= n হলে n-ও অন্তর্ভুক্ত হয়, যা সীমার বাইরে।", "সাধারণত item count-এর সঙ্গে < ব্যবহার করুন, অথবা inclusive upper bound বৈধ কি না নিশ্চিত করুন।"]
    },
    "Possible missing semicolon": {
      diagnosis: "This statement appears to end without the semicolon required by this language.",
      concept: "In C, C++, and Java, a semicolon terminates many declarations and statements. It tells the parser where one statement ends before the next begins.",
      fix: "Add ; at the end of this statement, then compile again to reveal any remaining independent errors.",
      bn: ["এই statement-এর শেষে ভাষাটির প্রয়োজনীয় semicolon নেই বলে মনে হচ্ছে।", "C, C++ ও Java-তে semicolon অনেক declaration ও statement শেষ করে। Parser বুঝতে পারে একটি statement কোথায় শেষ।", "এই statement-এর শেষে ; দিন, তারপর আবার compile করে অন্য error আছে কি না দেখুন।"]
    },
    "Unmatched braces": {
      diagnosis: "The opening and closing braces do not balance, so at least one code block is incomplete or closes in the wrong place.",
      concept: "Braces define nested scopes and block boundaries. Every opening { must have a matching } at the intended nesting level.",
      fix: "Match each brace pair and check the function or control block around the reported end of the file.",
      bn: ["খোলা ও বন্ধ brace-এর সংখ্যা মিলছে না; কোনো block অসম্পূর্ণ বা ভুল জায়গায় বন্ধ হয়েছে।", "Brace nested scope ও block-এর সীমানা নির্ধারণ করে। প্রতিটি { সঠিক nesting level-এ একটি } দিয়ে বন্ধ করতে হয়।", "প্রতিটি brace জোড়া মিলিয়ে দেখুন এবং file-এর শেষের কাছের function বা control block পরীক্ষা করুন।"]
    },
    "Possible array index out of bounds": {
      diagnosis: "This indexed access may request an element outside the collection's valid range.",
      concept: "For a collection with n elements, valid zero-based indices are 0 through n - 1. The actual index must stay in that range on every path.",
      fix: "Check the collection length before access and verify the loop's starting value, stopping condition, and index updates.",
      bn: ["এই indexed access collection-এর বৈধ সীমার বাইরের element চাইতে পারে।", "nটি element-এর zero-based index 0 থেকে n - 1। প্রতিটি execution path-এ index এই সীমায় থাকতে হবে।", "Access-এর আগে length যাচাই করুন এবং loop-এর শুরু, থামার condition ও index update পরীক্ষা করুন।"]
    },
    "Possible integer division": {
      diagnosis: "Both operands appear to be integers, so the fractional part of this division may be discarded.",
      concept: "Integer division produces an integer in C, C++, and Java. For example, 5 / 2 evaluates to 2, not 2.5.",
      fix: "Use a floating-point operand or an explicit conversion if the fractional result is required.",
      bn: ["দুই পাশ integer হওয়ায় ভাগফলের ভগ্নাংশ বাদ পড়তে পারে।", "C, C++ ও Java-তে integer division integer ফল দেয়। যেমন 5 / 2-এর ফল 2, 2.5 নয়।", "ভগ্নাংশ দরকার হলে একটি operand floating-point করুন বা explicit conversion ব্যবহার করুন।"]
    },
    "Potential integer overflow": {
      diagnosis: "This integer calculation may exceed the range of its destination type for sufficiently large values.",
      concept: "Integer types have finite ranges. Java int arithmetic wraps at 32 bits; signed overflow in C/C++ is undefined behavior, and exact type widths can vary by implementation.",
      fix: "Estimate the largest possible operands and intermediate result, then choose a suitable wider type or check bounds before the operation.",
      bn: ["বড় value হলে এই integer calculation destination type-এর সীমা ছাড়াতে পারে।", "Integer type-এর range সীমিত। Java int 32-bit-এ wrap করে; C/C++ signed overflow অনির্ধারিত আচরণ, আর type-এর exact width implementation অনুযায়ী বদলাতে পারে।", "সর্বোচ্চ operand ও intermediate result হিসাব করুন; উপযুক্ত বড় type নিন বা operation-এর আগে bounds যাচাই করুন।"]
    },
    "Division by zero": {
      diagnosis: "This division has a literal zero divisor and will fail or trigger undefined behavior when evaluated.",
      concept: "Division requires a nonzero denominator. Integer division by zero is an error; floating-point behavior can also be non-finite and unsuitable.",
      fix: "Guard the operation with a nonzero check and decide how the program should handle a zero denominator.",
      bn: ["এই ভাগে divisor সরাসরি শূন্য, তাই চালানোর সময় error বা অনির্ধারিত আচরণ হতে পারে।", "ভাগের denominator শূন্য হওয়া চলবে না। Integer division by zero error; floating-point ফলও ব্যবহার-অযোগ্য হতে পারে।", "ভাগের আগে denominator শূন্য নয় যাচাই করুন এবং শূন্য হলে কী হবে ঠিক করুন।"]
    },
    "Possible uninitialized variable": {
      diagnosis: "This variable appears to be read before this code assigns it a value.",
      concept: "A local C/C++ variable without an initializer has an indeterminate value. Reading it does not mean zero; the result can be unpredictable.",
      fix: "Initialize the variable at declaration or ensure every control-flow path assigns it before the read.",
      bn: ["এই variable-এ value দেওয়ার আগেই এটি পড়া হচ্ছে বলে মনে হচ্ছে।", "C/C++-এ initializer ছাড়া local variable-এর মান নির্ধারিত নয়। এটি শূন্য নয়; ফল অনির্ভরযোগ্য হতে পারে।", "Declaration-এর সময় initialize করুন অথবা পড়ার আগে প্রতিটি control-flow path-এ মান দিন।"]
    },
    "Possible unused variable": {
      diagnosis: "This variable is declared but does not appear to be used later.",
      concept: "An unused value often signals a missed calculation, stale code, or a name mismatch. It can also be intentional, so treat this as a review prompt.",
      fix: "Confirm the variable is needed; use it in the intended calculation or remove the declaration.",
      bn: ["এই variable declare করা হয়েছে, কিন্তু পরে ব্যবহার হয়েছে বলে মনে হচ্ছে না।", "অব্যবহৃত value বাদ পড়া calculation, পুরোনো code বা নামের ভুল বোঝাতে পারে। ইচ্ছাকৃতও হতে পারে, তাই যাচাই করুন।", "Variable-টি দরকার কি না দেখুন; দরকার হলে কাজে লাগান, না হলে declaration সরান।"]
    },
    "Possible infinite loop": {
      diagnosis: "This loop may not reach a stopping condition.",
      concept: "A loop terminates only when its condition becomes false or execution exits it. A constant-true condition or unchanged counter can keep it running indefinitely.",
      fix: "Identify the loop's progress variable and make sure every path updates it toward a reachable exit condition.",
      bn: ["এই loop থামার condition-এ পৌঁছাতে নাও পারে।", "Condition false হলে বা loop থেকে বের হলে loop থামে। সবসময় true condition বা অপরিবর্তিত counter অনির্দিষ্টকাল চালাতে পারে।", "Progress variable চিহ্নিত করুন এবং প্রতিটি path-এ exit condition-এর দিকে এগোয় কি না নিশ্চিত করুন।"]
    },
    "Missing return value": {
      diagnosis: "This non-void function appears to reach its end without returning a value.",
      concept: "A function declared with a result type promises a value to its caller. Every reachable path must produce a compatible return value.",
      fix: "Add a return with the correct type, or change the function's return type if it is not meant to produce a value.",
      bn: ["এই non-void function কোনো value return না করেই শেষ হতে পারে।", "Result type-সহ function caller-কে value দেওয়ার প্রতিশ্রুতি দেয়। প্রতিটি reachable path-এ উপযুক্ত return প্রয়োজন।", "সঠিক type-এর return দিন, অথবা value না দিলে function-এর return type পরিবর্তন করুন।"]
    },
    "Undeclared variable": {
      diagnosis: "The compiler cannot find a declaration for this name where it is being used.",
      concept: "A name must be declared in a visible scope before use. Misspellings, wrong capitalization, and block scope can all make a name unavailable.",
      fix: "Check spelling and capitalization, then declare the value or move its declaration into a scope visible at this line.",
      bn: ["এই নামটি ব্যবহারের জায়গায় compiler কোনো declaration খুঁজে পাচ্ছে না।", "কোনো নাম ব্যবহারের আগে দৃশ্যমান scope-এ declare করতে হয়। বানান, বড়-ছোট অক্ষর বা block scope-এর কারণে নামটি অদৃশ্য হতে পারে।", "বানান ও capitalization দেখুন; তারপর value declare করুন বা এই লাইনে দৃশ্যমান scope-এ declaration রাখুন।"]
    },
    "Type mismatch": {
      diagnosis: "A value's type does not match what this operation or destination expects.",
      concept: "Types define which values and operations are compatible. Some languages reject incompatible values at compile time; others fail or behave unexpectedly at runtime.",
      fix: "Inspect both operand types and the receiving type. Convert deliberately or change the expression so the types agree.",
      bn: ["কোনো value-এর type এই operation বা destination-এর প্রত্যাশিত type-এর সঙ্গে মিলছে না।", "Type নির্ধারণ করে কোন value ও operation একসঙ্গে ব্যবহারযোগ্য। ভাষাভেদে compiler এটি আটকায় অথবা runtime-এ সমস্যা হয়।", "দুই operand ও receiving type দেখুন। প্রয়োজন হলে স্পষ্ট conversion দিন বা expression সংশোধন করুন।"]
    },
    "Runtime index error": {
      diagnosis: "The program tried to access an array or collection position that does not exist.",
      concept: "A zero-based collection of length n only has indices 0 through n - 1. An empty collection has no valid index.",
      fix: "Check collection length before access and correct the index or loop boundary at the reported line.",
      bn: ["Program এমন array বা collection position access করেছে, যেটি নেই।", "দৈর্ঘ্য n হলে zero-based index 0 থেকে n - 1। খালি collection-এ কোনো valid index নেই।", "Access-এর আগে length যাচাই করুন এবং reported line-এ index বা loop boundary ঠিক করুন।"]
    },
    "Segmentation fault": {
      diagnosis: "The program accessed memory through an invalid address or object, and the operating system stopped it.",
      concept: "In C and C++, pointers and array indices must refer to valid live memory. Null, uninitialized, dangling, or out-of-range access can cause this failure.",
      fix: "Inspect the reported line and nearby pointer/index operations; validate bounds and pointer lifetime before dereferencing.",
      bn: ["Program অবৈধ address বা object দিয়ে memory access করায় operating system এটি থামিয়েছে।", "C ও C++-এ pointer এবং array index-কে বৈধ, জীবিত memory নির্দেশ করতে হয়। Null, uninitialized, dangling বা সীমা-বহির্ভূত access এই failure ঘটাতে পারে।", "Reported line ও আশপাশের pointer/index operation দেখুন; dereference-এর আগে bounds এবং pointer-এর lifetime যাচাই করুন।"]
    },
    "Division by zero runtime": {
      diagnosis: "The program attempted to divide by zero while it was running.",
      concept: "The denominator may have become zero through input or a calculation even when zero is not written directly in the source.",
      fix: "Trace where the denominator gets its value and handle zero before performing the division.",
      bn: ["চলার সময় program শূন্য দিয়ে ভাগ করার চেষ্টা করেছে।", "Source code-এ সরাসরি zero না থাকলেও input বা calculation থেকে denominator শূন্য হতে পারে।", "Denominator-এর value কোথা থেকে এসেছে অনুসরণ করুন এবং ভাগের আগে শূন্যের case সামলান।"]
    },
    "Check the standard I/O header": {
      diagnosis: "This C file calls printf without visibly including its declaration.",
      concept: "A header provides function declarations to the compiler. Without the proper declaration, the compiler may reject the call or assume the wrong interface.",
      fix: "Add #include <stdio.h> before using printf, scanf, or related standard I/O functions.",
      bn: ["এই C file-এ printf আছে, কিন্তু এর declaration-সহ header দেখা যাচ্ছে না।", "Header compiler-কে function declaration দেয়। সঠিক declaration না থাকলে call reject হতে পারে বা interface ভুল বোঝা হতে পারে।", "printf, scanf বা standard I/O function ব্যবহারের আগে #include <stdio.h> যোগ করুন।"]
    },
    "Check the iostream header": {
      diagnosis: "This C++ code uses cin or cout without visibly including iostream.",
      concept: "The standard stream objects and their declarations are supplied by the iostream header; they are not built into every source file automatically.",
      fix: "Include #include <iostream> before using std::cin or std::cout.",
      bn: ["এই C++ code-এ cin বা cout আছে, কিন্তু iostream include করা দেখা যাচ্ছে না।", "Standard stream object ও declaration iostream header থেকে আসে; প্রতিটি source file-এ এগুলো স্বয়ংক্রিয়ভাবে থাকে না।", "std::cin বা std::cout ব্যবহারের আগে #include <iostream> দিন।"]
    },
    "String compared with ==": {
      diagnosis: "This Java expression may compare String object identity instead of the text users see.",
      concept: "String is an object. The == operator compares whether two references point to the same object; equals() compares their character contents.",
      fix: "Use left.equals(right) for content comparison, and handle a possibly null left value when needed.",
      bn: ["এই Java expression দৃশ্যমান text নয়, String object-এর identity তুলনা করতে পারে।", "String একটি object। == দেখে দুই reference একই object নির্দেশ করে কি না; equals() অক্ষরের content তুলনা করে।", "Content তুলনায় left.equals(right) ব্যবহার করুন; left null হতে পারে কি না সেটিও দেখুন।"]
    },
    "Possible nested-loop performance cost": {
      diagnosis: "A loop appears inside another loop, so the inner work may repeat for every outer iteration.",
      concept: "If both loops scale with input size n, nested iteration can require roughly n squared operations. Actual complexity depends on bounds and early exits.",
      fix: "Estimate work at the largest expected input size and check whether indexing, a set, or a more direct algorithm can avoid repeated scans.",
      bn: ["একটি loop-এর ভেতরে আরেকটি loop আছে; তাই বাইরের প্রতিটি iteration-এ ভেতরের কাজ পুনরাবৃত্তি হতে পারে।", "দুটি loop-ই input size n অনুযায়ী চললে কাজ প্রায় n squared হতে পারে। প্রকৃত complexity bound ও early exit-এর ওপর নির্ভরশীল।", "বড় input-এ কাজের পরিমাণ হিসাব করুন এবং repeated scan এড়াতে indexing, set বা সরাসরি algorithm সম্ভব কি না দেখুন।"]
    },
    "Possible null pointer dereference": {
      diagnosis: "This C/C++ line appears to use a pointer without proving it refers to a live object.",
      concept: "A null pointer represents no object and cannot be dereferenced. A non-null pointer can still be invalid if its object has expired or memory was corrupted.",
      fix: "Establish pointer validity and object lifetime before dereferencing; use a clear null-handling path where appropriate.",
      bn: ["এই C/C++ লাইনে pointer-টি জীবিত object নির্দেশ করে কি না নিশ্চিত না করেই ব্যবহার হতে পারে।", "Null pointer কোনো object নির্দেশ করে না, তাই dereference করা যায় না। Non-null pointer-ও object শেষ হলে বা memory নষ্ট হলে অবৈধ হতে পারে।", "Dereference-এর আগে pointer validity ও object lifetime নিশ্চিত করুন এবং প্রয়োজনমতো null case সামলান।"]
    },
    "Potential recursion base-case concern": {
      diagnosis: "This recursive function's stopping case is not obvious in the simple pattern check.",
      concept: "Each recursive path needs a base case, and recursive calls should move toward it. A base case can be expressed in ways this checker does not recognize.",
      fix: "Trace the smallest input and verify every recursive branch reaches a base case while reducing the problem.",
      bn: ["এই recursive function-এর থামার case সহজ pattern-এ স্পষ্ট নয়।", "প্রতিটি recursive path-এর base case দরকার এবং call-গুলোকে তার দিকে এগোতে হয়। Checker সব valid pattern চিনতে পারে না।", "সবচেয়ে ছোট input অনুসরণ করুন; প্রতিটি recursive branch base case-এ পৌঁছায় ও problem ছোট করে কি না যাচাই করুন।"]
    }
  };

  function explanationDetails(finding, codeLines, mode, language) {
    const known = deepExplanations[finding.title];
    const line = codeLines[finding.line - 1] || "";
    const diagnosis = known ? known.diagnosis : finding.explanation;
    const concept = known ? known.concept : "This is a local pattern-based warning, not a full compiler or control-flow proof. The surrounding code and actual inputs determine whether it is a real bug.";
    const fix = known ? known.fix : finding.suggestion;
    const before = line || "(source line unavailable)";
    const after = finding.replacement || finding.suggestion;
    const title = finding.title;
    const issueType = /semicolon|colon|braces|Python 2 print/i.test(title) ||
      (title === "Assignment in condition" && language === "python") ? "Syntax pattern"
      : /runtime|segmentation|index out of bounds|null pointer|division by zero/i.test(title) ? "Runtime risk"
        : /maintainability|performance|secret|dynamic|SQL/i.test(title) ? "Code-quality or security advisory"
          : "Logic or correctness risk";
    const severity = issueType === "Syntax pattern" ? "High impact if confirmed"
      : issueType === "Runtime risk" ? "High impact if reached"
        : issueType === "Logic or correctness risk" ? "Behavior may be incorrect"
          : "Advisory only";
    const internalNotes = {
      "Missing colon": "Python's parser expects the block header to end before it can parse the indented suite. The interpreter reports a syntax failure; the exact reported location may be downstream from the missing punctuation.",
      "Possible Python 2 print syntax": "Python 3 parses print as an ordinary function call. Without parentheses this source form is rejected during parsing; it does not print a value first.",
      "Possible assignment in condition": "In C and C++, assignment yields the assigned value, which is then converted to a condition. Java also permits assignment expressions for booleans. This pattern can change state and choose an unintended branch.",
      "Assignment in condition": "The single equals operator stores a value. Python does not allow assignment expressions in this form inside a condition, so it is a syntax error rather than a false equality test.",
      "Possible off-by-one loop": "The loop condition is checked before each iteration. An inclusive bound may admit an index equal to the element count; whether that is invalid depends on what the bound represents.",
      "Possible array index out of bounds": "An invalid index may trigger a bounds exception in Python/Java; in C/C++ it can access outside the object and cause undefined behavior. This source pattern alone does not prove the index is invalid at runtime.",
      "String compared with ==": "Java evaluates == as reference identity for objects. Two strings with equal characters can be distinct objects, so the expression can evaluate false even when their text looks the same.",
      "Possible integer division": "When both operands are integer types, C/C++/Java perform integer division before any later assignment conversion; fractional information is already discarded.",
      "Possible uninitialized variable": "C and C++ automatic scalar locals without an initializer have indeterminate values. Java rejects reads of unassigned local variables, while Python reports an unbound name in the corresponding situation.",
      "Missing return value": "A non-void function contract requires a value on every reachable path. Falling through violates that contract; exact compiler behavior and diagnostics are language-specific."
    };
    const misconceptions = {
      "Possible off-by-one loop": "A common misconception is that <= means 'up to the number of items'. For zero-based indexes, the count itself is not a valid index.",
      "Possible array index out of bounds": "A common misconception is that an array's length is also its last index; the last index is length minus one.",
      "Possible integer division": "A common misconception is that assigning the result to a floating-point variable makes the division floating-point. Operand types determine the operation first.",
      "String compared with ==": "A common misconception is that == compares the visible characters of every object. In Java it compares object references.",
      "Possible uninitialized variable": "A common misconception is that a newly declared numeric local automatically starts at zero. That is not true for C/C++ automatic locals.",
      "Missing return value": "A common misconception is that calculating a local result makes it the function's return value; it must be returned explicitly."
    };
    const alternatives = {
      "Possible off-by-one loop": "When appropriate, iterate directly over the collection instead of managing an index.",
      "Possible array index out of bounds": "Prefer a bounds-aware iteration pattern or use the collection's iterator/foreach form when an index is unnecessary.",
      "String compared with ==": "Use Objects.equals(left, right) when either Java reference may be null.",
      "Possible integer division": "Use a wider/floating-point type only when the domain needs fractions; otherwise document intentional truncation.",
      "Possible uninitialized variable": "Initialize at the point of declaration, or restructure control flow so every path assigns the value before it is read."
    };
    const prevention = {
      "Possible off-by-one loop": "For n elements, test the first index, final intended index, and the condition just after the loop. Add an empty-collection case.",
      "Possible array index out of bounds": "Check collection size and test empty, one-element, and final-index cases; keep loop bounds tied to the same collection.",
      "Possible integer division": "Inspect operand types and intermediate expressions; test values whose quotient has a fractional part.",
      "String compared with ==": "Use value-comparison APIs consistently and include equal-but-distinct and null cases in tests.",
      "Possible uninitialized variable": "Initialize locals and review every branch before a read; enable compiler warnings and static analysis.",
      "Missing return value": "Review every branch of a non-void function and compile with warnings enabled."
    };
    const languageNotes = {
      c: "C note: out-of-range access and invalid pointer use can be undefined behavior; the language does not promise a safe exception.",
      cpp: "C++ note: invalid object access can be undefined behavior. Prefer standard containers and lifetime-aware ownership where applicable.",
      python: "Python note: values are dynamically typed; many type and bounds problems are reported at runtime rather than by a static compiler.",
      java: "Java note: array bounds and null dereferences normally produce runtime exceptions; reference equality is distinct from String value equality."
    };
    const bangla = known && known.bn ? known.bn : [
      finding.banglaExplanation || "এই local নিয়মটি একটি সম্ভাব্য code pattern শনাক্ত করেছে; এটি সম্পূর্ণ compiler বা control-flow বিশ্লেষণ নয়।",
      "এটি সত্যিকারের bug কি না তা আশপাশের code এবং ব্যবহৃত input-এর ওপর নির্ভর করে।",
      finding.banglaSuggestion || "আশপাশের code ও বাস্তব input দিয়ে যাচাই করুন।"
    ];
    let details;
    if (mode === "beginner") {
      details = {
        diagnosis: diagnosis + " The line number points to the first place to inspect; the actual cause can sometimes be on the line just before it.",
        concept: concept + " Think of this as the rule the compiler or runtime is applying, not merely a spelling correction.",
        fix: fix + " Make one change at a time and run the code again to confirm the result.",
        bangla: [bangla[0] + " মনে রাখুন, line number হলো আগে দেখার জায়গা—আসল কারণ আগের লাইনেও থাকতে পারে।", bangla[1] + " এটি শুধু বানান সংশোধন নয়; compiler বা runtime-এর প্রয়োগ করা নিয়মটি বুঝুন।", bangla[2] + " একবারে একটি পরিবর্তন করে আবার চালিয়ে ফল যাচাই করুন।"],
        before: before,
        after: after
      };
    } else if (mode === "advanced" || mode === "professional") {
      details = { diagnosis: diagnosis, concept: concept, fix: fix, bangla: bangla, before: before, after: after };
    } else {
      details = {
        diagnosis: diagnosis,
        concept: concept,
        fix: fix + " Re-run the program and inspect the next diagnostic, if any.",
        bangla: [bangla[0], bangla[1], bangla[2] + " আবার চালিয়ে পরের diagnostic আছে কি না দেখুন।"],
        before: before,
        after: after
      };
    }
    Object.assign(details, {
      issueType: issueType,
      severity: severity,
      exactLine: line,
      internal: internalNotes[title] || "The local rule matched a source pattern; it does not prove the full runtime path, compiler result, or user intent. Inspect this line together with its inputs and surrounding control flow.",
      misconception: misconceptions[title] || "This pattern can arise when a language rule or boundary is easy to overlook. This is a common learning pitfall, not a claim about why you wrote this code.",
      corrected: finding.replacement || "No automatic correction is safe to infer from this pattern alone. Review the suggested change and verify the intended behavior.",
      alternative: alternatives[title] || "No distinct alternative is asserted for this finding; choose a repair that preserves the program's intended behavior.",
      prevention: prevention[title] || finding.suggestion + " Add a focused test or review check for this case.",
      relatedConcept: title + " · " + issueType,
      expert: languageNotes[language] || "Language semantics vary; confirm this behavior against the selected language and compiler/runtime.",
      banglaIssueType: issueType === "Syntax pattern" ? "সম্ভাব্য syntax pattern"
        : issueType === "Runtime risk" ? "runtime ঝুঁকি"
          : issueType === "Logic or correctness risk" ? "logic বা correctness ঝুঁকি"
            : "code quality বা security advisory",
      banglaSeverity: issueType === "Syntax pattern" ? "নিশ্চিত হলে প্রভাব বেশি"
        : issueType === "Runtime risk" ? "চালু হলে প্রভাব বেশি"
          : issueType === "Logic or correctness risk" ? "আচরণ ভুল হতে পারে"
            : "শুধু পরামর্শ",
      banglaInternal: "এই স্থানীয় নিয়ম source pattern মিলিয়েছে; পুরো runtime path, compiler result বা programmer-এর উদ্দেশ্য নিশ্চিত করে না। input ও আশপাশের control flow-সহ line-টি যাচাই করুন।",
      banglaMisconception: "ভাষার নিয়ম বা boundary সহজে চোখ এড়িয়ে গেলে এই pattern দেখা দিতে পারে। এটি সাধারণ শেখার ভুলের উদাহরণ, আপনার উদ্দেশ্য সম্পর্কে দাবি নয়।",
      banglaCorrected: finding.replacement || "এই pattern থেকে নিরাপদ automatic correction নিশ্চিত করা যায় না। প্রস্তাবিত পরিবর্তন যাচাই করে intended behavior-এর সঙ্গে পরীক্ষা করুন।",
      banglaAlternative: alternatives[title] || "এই finding-এর জন্য আলাদা বিকল্প নিশ্চিতভাবে বলা যাচ্ছে না; intended behavior অক্ষুণ্ণ রাখে এমন সমাধান বেছে নিন।",
      banglaPrevention: prevention[title] || finding.banglaSuggestion + " এই case-এর জন্য focused test যোগ করুন।",
      banglaRelatedConcept: title + " · " + (issueType === "Syntax pattern" ? "syntax" : issueType === "Runtime risk" ? "runtime" : "programming concept"),
      banglaExpert: "Language-specific rule: " + ({ c: "C-তে invalid memory access undefined behavior হতে পারে।", cpp: "C++-এ object lifetime ও undefined behavior বিবেচনা করুন।", python: "Python-এ অনেক সমস্যা runtime-এ ধরা পড়ে।", java: "Java-তে reference ও exception semantics বিবেচনা করুন।" }[language] || "নির্বাচিত language-এর semantics যাচাই করুন।")
    });
    return details;
  }
  const bangla = {
    "Missing colon": ["Python-এ control statement বা function-এর পর colon দিতে হয়।", "লাইনের শেষে colon যোগ করুন।"],
    "Possible Python 2 print syntax": ["Python 3-এ print একটি function, তাই parentheses লাগে।", "print(value) ব্যবহার করুন।"],
    "Assignment in condition": ["একটি equals চিহ্ন assignment বোঝায়; condition-এ সাধারণত comparison দরকার।", "তুলনা করতে চাইলে == ব্যবহার করুন।"],
    "Possible assignment in condition": ["একটি equals চিহ্ন assignment বোঝায়; এতে condition-এর ফল বদলে যেতে পারে।", "আপনি == দিয়ে তুলনা করতে চেয়েছিলেন কি না দেখুন।"],
    "Check the standard I/O header": ["printf-এর declaration stdio.h-এ থাকে।", "C ফাইলের শুরুতে #include <stdio.h> যোগ করুন।"],
    "Check the iostream header": ["C++ stream-এর জন্য iostream header প্রয়োজন।", "ফাইলের শুরুতে #include <iostream> যোগ করুন।"],
    "String compared with ==": ["Java-তে == String-এর লেখা নয়, object reference তুলনা করে।", "String-এর লেখা তুলনা করতে .equals() ব্যবহার করুন।"],
    "Possible off-by-one loop": ["এই <= condition অতিরিক্ত একটি iteration চালাতে পারে।", "শেষ valid index যাচাই করে < দরকার কি না দেখুন।"],
    "Possible missing semicolon": ["এই statement-এ semicolon অনুপস্থিত হতে পারে।", "লাইনের শেষে ; দরকার কি না যাচাই করুন।"],
    "Unmatched braces": ["খোলা ও বন্ধ curly brace-এর সংখ্যা মেলেনি।", "প্রতিটি block-এর { এবং } মিলিয়ে দেখুন।"],
    "Possible array index out of bounds": ["Array বা list-এর valid সীমার বাইরে index ব্যবহার হতে পারে।", "প্রথম ও শেষ index এবং collection-এর length যাচাই করুন।"],
    "Possible nested-loop performance cost": ["একটির ভেতরে আরেকটি loop থাকায় বড় input-এ কাজের পরিমাণ দ্রুত বাড়তে পারে।", "বড় input দিয়ে complexity এবং বিকল্প algorithm বিবেচনা করুন।"],
    "Possible null pointer dereference": ["Null pointer dereference করলে program অনিরাপদভাবে আচরণ করতে পারে।", "Dereference করার আগে pointer বৈধ কি না যাচাই করুন।"],
    "Potential hard-coded secret": ["কোডে password, token বা key-এর মতো গোপন মান থাকতে পারে।", "Secret source code-এ না রেখে নিরাপদ configuration-এ রাখুন এবং প্রকাশিত হলে rotate করুন।"],
    "Potential unsafe dynamic evaluation": ["Dynamic evaluation অনির্ভরযোগ্য input পেলে নিরাপত্তা ঝুঁকি তৈরি করতে পারে।", "Input validate করুন এবং সম্ভব হলে eval/exec/system এড়িয়ে চলুন।"],
    "Potential SQL injection risk": ["Query-তে dynamic string জোড়া লাগানো হলে SQL injection-এর ঝুঁকি থাকতে পারে।", "Parameterized query ব্যবহার করুন; এই নিয়মটি শুধু code pattern দেখে সতর্ক করছে।"],
    "Potential recursion base-case concern": ["Recursive function-এর base case বা input ছোট হওয়ার pattern স্পষ্ট নয়। এটি heuristic signal, পূর্ণ control-flow analysis নয়।", "Base case নির্দিষ্ট করুন এবং প্রতিটি recursive call সেটির দিকে এগোয় কি না যাচাই করুন।"],
    "Potential maintainability concern": ["দীর্ঘ code line বা বড় source file review ও পরিবর্তনকে কঠিন করতে পারে। এটি কেবল আকারভিত্তিক signal।", "ছোট function, পরিষ্কার naming, এবং যৌক্তিক module boundary বিবেচনা করুন।"]
  };

  function analyze(code, language, mode, diagnosticOutput) {
    const lines = code.split(/\r?\n/);
    const findings = [];
    const integerVariables = language === "c" || language === "cpp" || language === "java"
      ? lines.map(function (line) {
        const declaration = line.match(/\b(?:int|long|short)\s+([A-Za-z_]\w*)\b/);
        return declaration ? declaration[1] : null;
      }).filter(Boolean)
      : [];
    const javaStringVariables = language === "java"
      ? lines.map(function (line) {
        const declaration = line.match(/^\s*(?:final\s+)?String\s+([A-Za-z_]\w*)\b/);
        return declaration ? declaration[1] : null;
      }).filter(Boolean)
      : [];
    function add(line, title, explanation, suggestion, replacement, level, certainty) {
      const translations = bangla[title] || ["এই নিয়মটি একটি সম্ভাব্য code pattern শনাক্ত করেছে; এটি compiler বা security verdict নয়।", "প্রাসঙ্গিক code এবং বাস্তব input দিয়ে সতর্কভাবে যাচাই করুন।"];
      const finding = {
        line: line,
        title: title,
        explanation: explanation,
        suggestion: suggestion,
        replacement: replacement || null,
        level: level || "beginner",
        certainty: certainty || "potential",
        banglaExplanation: translations[0],
        banglaSuggestion: translations[1]
      };
      finding.details = explanationDetails(finding, lines, mode, language);
      findings.push(finding);
    }

    lines.forEach(function (raw, index) {
      const line = raw.trim();
      const number = index + 1;
      if (!line || line.startsWith("//") || line.startsWith("#") || line.startsWith("/*") || line.startsWith("*")) return;

      if (language === "python") {
        if (/^(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(line) && !line.endsWith(":") && !line.endsWith("\\")) {
          add(number, "Missing colon", "Python uses a colon to start the indented body of a control statement or definition.", "Add a colon to the end of this line.", raw.replace(/\s*$/, ":"), "beginner", "detected");
        }
        if (/^\s*print\s+[^(:]/.test(raw)) {
          add(number, "Possible Python 2 print syntax", "In Python 3, print is a function and needs parentheses.", "Use print(value).", raw.replace(/^(\s*)print\s+(.+)$/, "$1print($2)"), "beginner", "detected");
        }
        if (/^\s*if\b[^:]*?(?<![=:!<>])=(?!=)[^:]*:/.test(raw)) {
          add(number, "Assignment in condition", "A single equals sign is assignment syntax; a condition usually needs a comparison.", "If you meant to compare values, use ==.", raw.replace(/(?<![=:!<>])=(?!=)/, "=="), "beginner", "detected");
        }
      } else {
        if (/^\s*if\s*\([^)]*(?<![=!<>])=(?!=)[^)]*\)/.test(raw)) {
          add(number, "Possible assignment in condition", "A single equals sign assigns a value. This may make the condition behave differently than intended.", "Check whether you meant to compare with ==.", raw.replace(/(?<![=!<>])=(?!=)/, "=="));
        }
        if ((language === "c" || language === "cpp") && /\bprintf\s*\(/.test(line) && !/^\s*#include\s*</.test(code) && !/stdio\.h/.test(code)) {
          add(number, "Check the standard I/O header", "printf is declared in stdio.h; without that include, many compilers will report a declaration issue.", "Add #include <stdio.h> near the top of a C source file.");
        }
        if (language === "cpp" && /\b(?:cout|cin)\s*(?:<<|>>)/.test(line) && !/^\s*#include\s*</.test(code) && !/iostream/.test(code)) {
          add(number, "Check the iostream header", "The C++ stream objects are declared by the iostream header.", "Add #include <iostream> near the top of the file.");
        }
        if (language === "java" && javaStringVariables.some(function (name) {
          return new RegExp("\\b" + name + "\\s*==\\s*[\"']|[\"'][^\"']*[\"']\\s*==\\s*\\b" + name + "\\b").test(line);
        })) {
          const equality = raw.match(/(\b[A-Za-z_]\w*\b)\s*==\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')\s*==\s*(\b[A-Za-z_]\w*\b)/);
          const variable = equality && (equality[1] || equality[4]);
          const literal = equality && (equality[2] || equality[3]);
          const replacement = variable && javaStringVariables.indexOf(variable) >= 0
            ? raw.replace(equality[0], "java.util.Objects.equals(" + variable + ", " + literal + ")")
            : null;
          add(number, "String compared with ==", "Java's == checks whether two references are identical, rather than comparing their text.", "Use .equals() to compare String contents.", replacement, "intermediate");
        }
        if (/\bfor\s*\([^;]*\b\w+\s*=\s*0\s*;\s*\w+\s*<=\s*\w+/.test(line)) {
          add(number, "Possible off-by-one loop", "A <= bound can include one extra iteration. For zero-based arrays, the final valid index is length - 1.", "Check whether this condition should use < instead of <=.", raw.replace("<=", "<"), "intermediate");
        }
        if ((language === "c" || language === "cpp") && /\b(?:int|float|double|char)\s+\w+\s*=\s*[^;{}]+$/.test(line)) {
          add(number, "Possible missing semicolon", "C and C++ declarations need to end with a semicolon.", "Add ; at the end of this declaration.", raw.replace(/\s*$/, ";"));
        } else if (language === "java" && /^(?!.*[{}:;]\s*$)(?:int|double|float|boolean|char|String|long|short|byte)\s+\w+\s*=\s*[^;{}]+$/.test(line)) {
          add(number, "Possible missing semicolon", "Java declarations and statements need to end with a semicolon.", "Add ; at the end of this statement.", raw.replace(/\s*$/, ";"));
        } else if ((language === "c" || language === "cpp" || language === "java") &&
          /^(?:return\b.+|(?:printf|puts|scanf|std::cout|std::cin|System\.out\.print(?:ln)?|[A-Za-z_]\w*)\s*.+\)|[A-Za-z_]\w*\s*(?:\+=|-=|\*=|\/=|=(?!=)|\+\+|--)\s*[^;{}]+)$/.test(line) &&
          !/[;{}:]$/.test(line) && !/^(?:if|for|while|switch|catch)\b/.test(line)) {
          add(number, "Possible missing semicolon", "This looks like a statement, and statements in this language usually end with a semicolon.", "Check whether this line needs ;.", raw.replace(/\s*$/, ";"));
        }
      }
      if ((language === "c" || language === "cpp" || language === "java") && /\b(?:\d+|[A-Za-z_]\w*)\s*\/\s*0+(?:\D|$)/.test(line)) {
        add(number, "Division by zero", "This expression divides by the literal value zero.", "Guard the denominator so it is nonzero before dividing.", null, "beginner", "detected");
      } else if ((language === "c" || language === "cpp" || language === "java") && /\b\d+\s*\/\s*\d+\b/.test(line)) {
        add(number, "Possible integer division", "Integer literals on both sides of / use integer division in this language; for example, 5 / 2 produces 2.", "Use a floating-point operand or explicit conversion if you need a fractional result.", null, "intermediate");
      }
      if ((language === "c" || language === "cpp" || language === "java") &&
          (/^\s*(?:int|long|short)\s+[A-Za-z_]\w*\s*=.*(?:[A-Za-z_]\w*\s*[+*]|[+*]\s*[A-Za-z_]\w*)/.test(raw) ||
           (integerVariables.length > 0 && new RegExp("^\\s*(?:" + integerVariables.join("|") + ")\\s*(?:\\+=|-=|\\*=)").test(raw)))) {
        add(number, "Potential integer overflow", "This integer arithmetic uses variable operands or accumulation; large values may exceed the destination type's range.", "Check the maximum possible value and intermediate results before choosing the integer type.", null, "intermediate");
      }
      const uninitialized = (language === "c" || language === "cpp") && raw.match(/^\s*(?:int|float|double|char|long|short)\s+([A-Za-z_]\w*)\s*;\s*$/);
      if (uninitialized) {
        const variable = uninitialized[1];
        const laterCode = lines.slice(index + 1).join("\n");
        const firstMention = new RegExp("\\b" + variable + "\\b").exec(laterCode);
        const firstWrite = new RegExp("\\b" + variable + "\\s*(?:=|\\+=|-=|\\*=|/=|\\+\\+|--)").exec(laterCode);
        const selfReadOnFirstWrite = firstWrite && new RegExp("\\b" + variable + "\\s*=\\s*[^;]*\\b" + variable + "\\b").test(laterCode.slice(firstWrite.index));
        if (firstMention && (!firstWrite || firstMention.index < firstWrite.index || selfReadOnFirstWrite)) {
          add(number, "Possible uninitialized variable", "This local variable has no initializer, and later code appears to read it before assigning it.", "Initialize it here or assign it on every path before its first read.", null, "intermediate");
        }
      }
      if (/^\s*(?:while\s*\(\s*(?:true|1)\s*\)|while\s+True\s*:)/.test(raw)) {
        const body = lines.slice(index + 1, Math.min(lines.length, index + 12)).join("\n");
        if (!/\b(?:break|return|exit)\b/.test(body)) {
          add(number, "Possible infinite loop", "This loop condition is always true, and no nearby break or return was found.", "Add a reachable exit condition or update the loop so its condition can become false.", null, "intermediate");
        }
      }
    });

    if (language === "c" || language === "cpp" || language === "java") {
      lines.forEach(function (raw, index) {
        const definition = raw.match(/^\s*(?:(?:public|private|protected|static|final|inline|virtual|const)\s+)*(?:int|long|short|float|double|char|bool|boolean|String)\s+([A-Za-z_]\w*)\s*\([^;]*\)\s*\{/);
        if (!definition || definition[1] === "main") return;
        let depth = 0;
        const body = [];
        for (let bodyIndex = index; bodyIndex < lines.length; bodyIndex += 1) {
          const codeLine = lines[bodyIndex].replace(/\/\/.*$/, "").replace(/"(?:\\.|[^"\\])*"/g, '""');
          depth += (codeLine.match(/{/g) || []).length;
          depth -= (codeLine.match(/}/g) || []).length;
          body.push(codeLine);
          if (bodyIndex > index && depth <= 0) break;
        }
        if (depth <= 0 && !/\breturn\b/.test(body.join("\n"))) {
          add(index + 1, "Missing return value", "This non-void function appears to have no return statement in its body.", "Return a value compatible with the function's declared type.", null, "intermediate");
        }
      });
    }

    lines.forEach(function (raw, index) {
      const declaration = raw.match(/^\s*(?:int|float|double|char|long|short|boolean|String|auto|var|let|const)\s+([A-Za-z_]\w*)\s*(?:=[^;]*)?;?\s*$/);
      if (!declaration || /\b(?:for|while)\s*\(/.test(raw)) return;
      const name = declaration[1];
      const laterCode = lines.slice(index + 1).join("\n");
      const earlierCode = lines.slice(0, index).join("\n");
      if (!new RegExp("\\b" + name + "\\b").test(laterCode) && !new RegExp("\\b" + name + "\\b").test(earlierCode)) {
        add(index + 1, "Possible unused variable", "This declared variable does not appear elsewhere in the source.", "Use it in the intended calculation or remove it if it is no longer needed.", null, "intermediate");
      }
    });

    if (language === "c" || language === "cpp" || language === "java") {
      let opens = 0;
      let closes = 0;
      lines.forEach(function (raw) {
        const codeLine = raw.replace(/\/\/.*$/, "").replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/'(?:\\.|[^'\\])*'/g, "''");
        opens += (codeLine.match(/{/g) || []).length;
        closes += (codeLine.match(/}/g) || []).length;
      });
      if (opens !== closes) {
        add(Math.max(1, lines.length), "Unmatched braces", "The number of opening and closing braces does not match. This can leave a block unfinished or close it too early.", "Check each function, class, and control block for a matching { and }.", null, "beginner", "detected");
      }
    }

    const dynamicSqlLine = lines.findIndex(function (sourceLine) {
      return /\b(?:query|sql)\b\s*=\s*.*(?:\+|\.format\s*\(|f["'])/i.test(sourceLine) &&
        /\b(?:select|insert|update|delete)\b/i.test(sourceLine);
    });
    const queryExecutionLine = lines.findIndex(function (sourceLine) { return /\b(?:execute|query)\s*\(/i.test(sourceLine); });
    lines.forEach(function (raw, index) {
      const line = raw.trim();
      const number = index + 1;
      if (!line || line.startsWith("//") || line.startsWith("#") || line.startsWith("/*") || line.startsWith("*")) return;
      if (/^[A-Za-z_]\w*\s*\[[^\]]+\]\s*=/.test(line) &&
          (/\.length\b|\.size\s*\(\s*\)|\blen\s*\(/.test(line) || /\[\s*\d+\s*\]/.test(line))) {
        add(number, "Possible array index out of bounds", "This line uses an indexed collection. The available code pattern cannot confirm that the index stays within its valid bounds.", "Check the collection length and ensure every possible index is valid.", null, "intermediate");
      }
      if ((language === "c" || language === "cpp") && /(?:\*\s*(?:NULL|nullptr)\b|(?:NULL|nullptr)\s*->)/.test(line)) {
        add(number, "Possible null pointer dereference", "This line combines a null pointer value with pointer use. The surrounding control flow is not evaluated.", "Do not dereference a pointer unless it points to a live object.", null, "advanced");
      }
      if (mode === "professional" && /\b(?:password|passwd|secret|api[_-]?key|access[_-]?token)\b\s*[:=]\s*["'][^"']{6,}["']/i.test(line)) {
        add(number, "Potential hard-coded secret", "A string assigned to a secret-like variable may be a credential. The checker cannot determine whether it is real or active.", "Move secrets to a secure runtime configuration, and rotate any credential that may have been exposed.", null, "professional");
      }
      if (mode === "professional" && ((language === "python" && /\b(?:eval|exec)\s*\(/.test(line)) || ((language === "c" || language === "cpp") && /\bsystem\s*\(/.test(line)))) {
        add(number, "Potential unsafe dynamic evaluation", "Dynamic evaluation or shell invocation can be dangerous when values are influenced by untrusted input.", "Avoid dynamic execution where possible; validate inputs and use safer APIs.", null, "professional");
      }
      if (mode === "professional" && (
        /\b(?:execute|query)\s*\([^)]*(?:\+|%s|\.format\s*\(|f["'])/i.test(line) ||
        (dynamicSqlLine >= 0 && queryExecutionLine === index)
      )) {
        add(number, "Potential SQL injection risk", "This query-like call appears to combine a query with dynamic string construction. The checker cannot verify the database API or input source.", "Use parameterized queries instead of concatenating input into SQL.", null, "professional");
      }
    });

    if (language === "python" && (mode === "advanced" || mode === "professional")) {
      lines.forEach(function (raw, index) {
        const definition = raw.match(/^\s*def\s+([A-Za-z_]\w*)\s*\(/);
        if (!definition) return;
        const functionName = definition[1];
        const body = [];
        for (let bodyIndex = index + 1; bodyIndex < lines.length; bodyIndex += 1) {
          if (/^\S/.test(lines[bodyIndex]) && /^\s*def\s+/.test(lines[bodyIndex])) break;
          body.push(lines[bodyIndex]);
        }
        const recursiveCall = body.findIndex(functionLine => new RegExp("\\b" + functionName + "\\s*\\(").test(functionLine));
        if (recursiveCall >= 0 && !/\bif\b.*(?:==\s*0|<=\s*1|is\s+None)/.test(body.slice(0, recursiveCall + 1).join("\n"))) {
          add(index + recursiveCall + 2, "Potential recursion base-case concern", "This function calls itself, but a simple base-case pattern was not found before the recursive call. More complex valid base cases may not be recognized.", "Check that every recursive path reaches a base case and reduces the problem.", null, "advanced");
        }
      });
    }

    if (mode === "advanced" || mode === "professional") {
      let outerLoopIndent = null;
      lines.forEach(function (raw, index) {
        const line = raw.trim();
        const isLoop = language === "python" ? /^(for|while)\b/.test(line) : /\b(for|while)\s*\(/.test(line);
        if (!isLoop) return;
        const indent = raw.length - raw.trimStart().length;
        if (outerLoopIndent !== null && indent > outerLoopIndent) {
          add(index + 1, "Possible nested-loop performance cost", "A loop appears inside another loop. This can increase work substantially as input grows; static indentation or braces are only a rough signal.", "Estimate the algorithm's complexity and test representative input sizes.", null, "advanced");
          outerLoopIndent = null;
          return;
        }
        outerLoopIndent = indent;
      });
    }

    if (mode === "professional") {
      const longLine = lines.findIndex(function (line) { return line.length > 120; });
      if (longLine >= 0) {
        add(longLine + 1, "Potential maintainability concern", "This line is longer than 120 characters, which can make code harder to scan. The checker cannot assess the surrounding style conventions.", "Consider extracting a helper or formatting the expression across multiple lines.", null, "professional");
      } else if (lines.length > 80) {
        add(1, "Potential maintainability concern", "This file contains more than 80 lines. File size alone does not indicate poor quality, but it can be a useful review prompt.", "Consider whether related responsibilities can be separated into focused modules.", null, "professional");
      }
    }

    if (diagnosticOutput) {
      const diagnostic = String(diagnosticOutput);
      const lineMatch = diagnostic.match(/(?:line\s*[:#]?\s*|:\s*)(\d+)(?::\d+)?/i) ||
        diagnostic.match(/(?:\.c|\.cc|\.cpp|\.java|\.py):(\d+)(?::\d+)?/i);
      const lineNumber = lineMatch ? Math.max(1, Math.min(lines.length, Number(lineMatch[1]))) : 1;
      const hasLine = Boolean(lineMatch);
      const line = lines[lineNumber - 1] || "";
      let title = "Compiler/runtime diagnostic";
      let explanation = "The compiler or runtime reported a failure. Read the first diagnostic and inspect the indicated line plus the line immediately before it.";
      let suggestion = "Use the diagnostic location and message to inspect the nearby source; later errors may be consequences of the first one.";
      let level = "beginner";
      if (/IndexError|ArrayIndexOutOfBounds|index out of range|out of bounds|vector.*range/i.test(diagnostic)) {
        title = "Runtime index error";
        explanation = "The runtime reports that an array or collection index is outside its valid range.";
        suggestion = "Check collection length and correct the index or loop boundary.";
      } else if (/segmentation fault|access violation|EXC_BAD_ACCESS/i.test(diagnostic)) {
        title = "Segmentation fault";
        explanation = "The program tried to access invalid memory, commonly through a bad pointer or out-of-range index.";
        suggestion = "Validate pointer values, object lifetime, and array bounds near the reported line.";
        level = "intermediate";
      } else if (/ZeroDivisionError|division by zero|ArithmeticException/i.test(diagnostic)) {
        title = "Division by zero runtime";
        explanation = "The runtime stopped because a division used a zero denominator.";
        suggestion = "Trace the denominator's value and handle zero before dividing.";
      } else if (/not declared|undeclared identifier|cannot find symbol|is not defined/i.test(diagnostic)) {
        title = "Undeclared variable";
        explanation = "The compiler or interpreter cannot resolve a name used at this location.";
        suggestion = "Check spelling, capitalization, and whether the declaration is visible in this scope.";
      } else if (/incompatible types|cannot be converted|TypeError|unsupported operand|has no attribute/i.test(diagnostic)) {
        title = "Type mismatch";
        explanation = "This operation receives a value of a type it cannot use as written.";
        suggestion = "Check the types of the values involved and convert deliberately or change the operation.";
      } else if (/expected\s+['"`]?;|expected ';'|missing\s+semicolon/i.test(diagnostic)) {
        title = "Possible missing semicolon";
        explanation = "The compiler expected a statement terminator at or near this location.";
        suggestion = "Check this statement and the preceding line for a missing semicolon.";
      } else if (/missing return statement|control reaches end of non-void|non-void function.*return/i.test(diagnostic)) {
        title = "Missing return value";
        explanation = "A function declared to return a value has a path that reaches its end without returning one.";
        suggestion = "Return a value of the declared type on every reachable path.";
        level = "intermediate";
      }
      const detailFinding = {
        line: lineNumber,
        title: title,
        explanation: explanation,
        suggestion: suggestion,
        replacement: title === "Possible missing semicolon" && line && !/;\s*$/.test(line) ? line.replace(/\s*$/, ";") : null,
        level: level,
        certainty: "detected",
        banglaExplanation: "Compiler বা runtime এই failure জানিয়েছে। প্রথম diagnostic এবং তার আশপাশের source line পরীক্ষা করুন।",
        banglaSuggestion: "প্রথম error-এর location থেকে শুরু করুন; পরের error-গুলো প্রথমটির ফল হতে পারে।"
      };
      detailFinding.details = explanationDetails(detailFinding, lines, mode, language);
      detailFinding.banglaSuggestion = detailFinding.details.bangla[2];
      if (!hasLine) {
        detailFinding.details.diagnosis += " The tool output did not include a parseable source line, so line 1 is only a starting point.";
        detailFinding.details.bangla[0] += " Output থেকে নির্দিষ্ট line বোঝা যায়নি, তাই line 1 শুধু শুরু করার জায়গা।";
      }
      findings.push(detailFinding);
    }

    const seen = new Set();
    const unique = findings.filter(function (finding) {
      const key = finding.line + ":" + finding.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const activeMode = levelOrder[mode] === undefined ? "beginner" : mode;
    const foundationalFindings = new Set([
      "String compared with ==",
      "Possible off-by-one loop",
      "Possible array index out of bounds",
      "Possible integer division",
      "Potential integer overflow",
      "Possible uninitialized variable",
      "Possible unused variable",
      "Possible infinite loop",
      "Missing return value",
      "Undeclared variable",
      "Type mismatch",
      "Runtime index error",
      "Segmentation fault",
      "Division by zero runtime",
      "Compiler/runtime diagnostic"
    ]);
    const visibleFindings = unique.filter(function (finding) {
      return levelOrder[finding.level] <= levelOrder[activeMode] || foundationalFindings.has(finding.title);
    });
    return {
      language: labels[language] || language,
      findings: visibleFindings,
      correctedCode: visibleFindings.some(function (item) { return item.replacement; })
        ? lines.map(function (line, index) {
          const item = visibleFindings.find(function (finding) { return finding.line === index + 1 && finding.replacement; });
          return item ? item.replacement : line;
        }).join("\n")
        : null
    };
  }

  function stripLineComments(source, language, state) {
    const isPython = language === "python";
    let output = "";
    let quote = "";
    let escaped = false;
    for (let index = 0; index < source.length; index += 1) {
      const character = source[index];
      const next = source[index + 1];
      if (state.inBlockComment) {
        if (character === "*" && next === "/") {
          state.inBlockComment = false;
          index += 1;
        }
        continue;
      }
      if (quote) {
        output += character;
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === quote) quote = "";
        continue;
      }
      if (!isPython && character === "/" && next === "*") {
        state.inBlockComment = true;
        index += 1;
      } else if (character === "/" && next === "/") {
        break;
      } else if (isPython && character === "#") {
        break;
      } else {
        output += character;
        if (character === "\"" || character === "'") quote = character;
      }
    }
    return output;
  }

  function explainActiveLine(line, language) {
    const trimmed = line.trim();
    if (/^[{}]\s*;?$/.test(trimmed)) return "This brace marks the start or end of a code block.";
    if (/^#\s*include\b/.test(trimmed)) return "This includes a library header so the program can use its declarations.";
    if (/^(import|from)\b/.test(trimmed)) return "This imports a module or library the program uses.";
    if (/^using\s+namespace\b/.test(trimmed)) return "This makes names from a C++ namespace available without repeating its prefix.";
    if (/^(?:(?:public|private|protected|abstract|final|static)\s+)*(?:class|interface|enum|record)\b/.test(trimmed)) {
      return "This declares a class or type that groups related data and behavior.";
    }
    if (/^(?:}\s*)?(?:else\b|elif\b|else\s+if\b|if\b|switch\b|case\b|default\b)/.test(trimmed)) {
      return "This checks a condition or selects a branch that controls which code runs.";
    }
    if (/^(for\b|while\b|do\b)/.test(trimmed)) return "This loop repeats its body while its iteration rule or condition allows.";
    if (/^return\b/.test(trimmed)) return "This returns a value from the current function, or ends that function.";
    if (/^(def\s+\w+|(?:public|private|protected|static|final|synchronized|abstract|\s)*[\w:<>,*&\[\]\s]+\s+\w+\s*\([^;]*\)\s*(?:\{|$))/.test(trimmed)) {
      return "This defines a function or method and describes the work it can perform.";
    }
    if (/\b(?:input|scanf|fscanf|cin|nextInt|nextLine|readLine|read)\s*(?:\(|>>)/.test(trimmed)) {
      return "This reads input that the program will use.";
    }
    if (/\b(?:print|printf|puts|putchar|println|printStream|console\.log)\s*\(/.test(trimmed) ||
        /\b(?:cout|System\.out)\b/.test(trimmed)) {
      return "This displays a value or message as program output.";
    }
    if (/^(?:const|let|var|int|long|short|float|double|char|bool|boolean|string|String|auto|unsigned|static)\b/.test(trimmed) ||
        /^[A-Za-z_$][\w$]*(?:(?:::|\.)[A-Za-z_$][\w$]*)*(?:<[^>]+>)?(?:\[\])?\s+[*&]?[A-Za-z_$][\w$]*\s*(?:=|;|,|\[)/.test(trimmed)) {
      return "This declares a variable and may also give it its starting value.";
    }
    if (/^[A-Za-z_]\w*\s*(?:\+=|-=|\*=|\/=|%=|=(?!=))/.test(trimmed)) {
      return /(?:\+=|-=|\*=|\/=|%=)|[+\-*\/%]/.test(trimmed)
        ? "This updates a variable using a calculation."
        : "This assigns a value to a variable.";
    }
    if (/^[A-Za-z_]\w*\s*\(/.test(trimmed) || /^\w[\w.]*\s*\(/.test(trimmed)) {
      return "This calls a function or method to perform an operation.";
    }
    if (/^(?:#|\/\/|\/\*|\*\/)/.test(trimmed)) return "This is a directive or structural statement.";
    return language === "python"
      ? "This statement performs an operation in the program."
      : "This statement performs an operation or completes part of a code block.";
  }

  function explainTraceLine(line, language) {
    const trimmed = line.trim();
    const assignment = trimmed.match(/^(?:(?:const|let|var|int|long|short|float|double|char|bool|boolean|String|auto)\s+)?([A-Za-z_]\w*)\s*(=|\+=|-=|\*=|\/=|\+\+|--)\s*(.*?);?$/);
    if (/^(?:if|elif|else\s+if|else|switch|case|default)\b/.test(trimmed)) {
      return {
        en: "Branch check: this condition selects which following block can run; values and input determine the chosen path.",
        bn: "Branch পরীক্ষা: condition অনুযায়ী পরের কোন block চলবে তা বেছে নেয়; value ও input-এর ওপর path নির্ভর করে।"
      };
    }
    const cLoop = trimmed.match(/^for\s*\(\s*(?:int\s+)?([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<|<=)\s*(\d+)\s*;\s*(?:\1\+\+|\+\+\1|\1\s*\+=\s*(\d+))\s*\)/);
    const pyLoop = language === "python" && trimmed.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?(?:,\s*(-?\d+)\s*)?\):/);
    if (cLoop) {
      const start = Number(cLoop[2]);
      const bound = Number(cLoop[4]);
      const step = Number(cLoop[5] || 1);
      const inclusive = cLoop[3] === "<=";
      const values = [];
      for (let value = start; (inclusive ? value <= bound : value < bound) && values.length < 20; value += step) values.push(value);
      return {
        en: "Loop trace: " + cLoop[1] + " starts at " + start + ", advances by " + step + ", and is checked before each pass. Literal-bound values: " + (values.length ? values.join(", ") + (values.length === 20 ? ", …" : "") : "no iterations") + ".",
        bn: "Loop trace: " + cLoop[1] + " শুরু হয় " + start + " থেকে, প্রতি ধাপে " + step + " বাড়ে এবং প্রতিটি pass-এর আগে condition পরীক্ষা হয়। Literal bound অনুযায়ী value: " + (values.length ? values.join(", ") + (values.length === 20 ? ", …" : "") : "কোনো iteration নয়") + "।"
      };
    }
    if (pyLoop) {
      const variable = pyLoop[1];
      const start = pyLoop[3] === undefined ? 0 : Number(pyLoop[2]);
      const end = pyLoop[3] === undefined ? Number(pyLoop[2]) : Number(pyLoop[3]);
      const step = Number(pyLoop[4] || 1);
      const values = [];
      for (let value = start; (step > 0 ? value < end : value > end) && values.length < 20; value += step) values.push(value);
      return {
        en: "Loop trace: " + variable + " takes the range values " + (values.length ? values.join(", ") + (values.length === 20 ? ", …" : "") : "no iterations") + "; Python excludes the stop value.",
        bn: "Loop trace: " + variable + " range-এর value নেয় " + (values.length ? values.join(", ") + (values.length === 20 ? ", …" : "") : "কোনো iteration নয়") + "; Python stop value অন্তর্ভুক্ত করে না।"
      };
    }
    if (/^(?:for|while|do)\b/.test(trimmed)) {
      return {
        en: "Loop trace: the body repeats according to this condition/iteration rule. Static analysis cannot determine the count when it depends on input or changing runtime values.",
        bn: "Loop trace: এই condition/iteration rule অনুযায়ী body বারবার চলে। Input বা runtime value-এর ওপর নির্ভর করলে static analysis iteration সংখ্যা নিশ্চিত করতে পারে না।"
      };
    }
    if (/^(?:input|scanf|fscanf|cin|nextInt|nextLine|readLine|read)\b|\b(?:input|scanf|fscanf|cin|nextInt|nextLine|readLine)\s*(?:\(|>>)/.test(trimmed)) {
      return {
        en: "Input trace: this line consumes stdin or reads a value. The exact variable state depends on the submitted input and conversion rules.",
        bn: "Input trace: এই লাইন stdin বা অন্য value পড়ে। Variable-এর সঠিক মান submitted input ও conversion rule-এর ওপর নির্ভর করে।"
      };
    }
    if (/\b(?:print|printf|puts|println|console\.log)\s*\(|\b(?:cout|System\.out)\b/.test(trimmed)) {
      return {
        en: "Output trace: this line writes the current value(s) to stdout. Check formatting, newline behavior, and whether this line is reached on every branch.",
        bn: "Output trace: এই লাইন বর্তমান value stdout-এ লেখে। Formatting, newline এবং প্রতিটি branch-এ লাইনটি চলে কি না যাচাই করুন।"
      };
    }
    if (assignment) {
      const operator = assignment[2];
      const enAction = operator === "=" ? "sets" : operator === "++" ? "increments" : operator === "--" ? "decrements" : "updates";
      const bnAction = operator === "=" ? "মান দেয়" : operator === "++" ? "এক বাড়ায়" : operator === "--" ? "এক কমায়" : "পরিবর্তন করে";
      return {
        en: "State change: this line " + enAction + " " + assignment[1] + (assignment[3] ? " using " + assignment[3].replace(/;$/, "") : "") + ". The exact result depends on the current value and path.",
        bn: "মানের পরিবর্তন: এই লাইন " + assignment[1] + "-এর " + bnAction + (assignment[3] ? " (" + assignment[3].replace(/;$/, "") + " দিয়ে)" : "") + "। সঠিক ফল আগের মান ও execution path-এর ওপর নির্ভর করে।"
      };
    }
    if (/^return\b/.test(trimmed)) {
      return {
        en: "Function trace: execution leaves this function here and passes the returned value (if any) to its caller.",
        bn: "Function trace: execution এখানে function থেকে বের হয় এবং return value (থাকলে) caller-কে দেয়।"
      };
    }
    return {
      en: explainActiveLine(trimmed, language) + " Its runtime effect depends on whether control reaches this line and on the current values.",
      bn: (/^[{}]\s*;?$/.test(trimmed) ? "এই brace code block শুরু বা শেষ করে।" :
        /^#\s*include\b/.test(trimmed) ? "এই header থেকে প্রয়োজনীয় declaration নেওয়া হয়।" :
        /^(?:import|from)\b/.test(trimmed) ? "এই লাইন প্রয়োজনীয় module বা library import করে।" :
        /^(?:def|function)\b/.test(trimmed) || /^(?:(?:public|private|protected|static|final|inline|virtual)\s+)*(?:int|long|short|float|double|char|bool|boolean|String|void)\s+\w+\s*\(/.test(trimmed) ? "এই লাইন function বা method define করে; function call হলে এর body চালু হয়।" :
        /^(?:public|private|protected|static|final|synchronized|abstract|class)\b/.test(trimmed) ? "এই লাইন class, type বা method-এর গঠন নির্ধারণ করে।" :
        /^(?:const|let|var|int|long|short|float|double|char|bool|boolean|String|auto)\b/.test(trimmed) ? "এই লাইন variable declare করে এবং শুরুতে value দিতে পারে।" :
        "এই statement program-এর একটি operation সম্পন্ন করে।") + " এটি চলবে কি না এবং ফল কী হবে তা control flow ও বর্তমান value-এর ওপর নির্ভর করে।"
    };
  }

  function getLoopStateTraces(activeLines, language) {
    const knownValues = {};
    const statesByLine = {};
    activeLines.forEach(function (item) {
      const declaration = item.code.match(/^(?:(?:int|long|short|float|double|auto|let|var|const)\s+)?([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*;?$/);
      if (declaration) knownValues[declaration[1]] = Number(declaration[2]);
    });
    activeLines.forEach(function (item, index) {
      const cLoop = item.code.match(/^for\s*\(\s*(?:int\s+)?([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<|<=)\s*(\d+)\s*;\s*(?:\1\+\+|\+\+\1|\1\s*\+=\s*(\d+))\s*\)/);
      const pyLoop = language === "python" && item.code.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?(?:,\s*(-?\d+)\s*)?\):/);
      if (!cLoop && !pyLoop) return;
      const loopVariable = cLoop ? cLoop[1] : pyLoop[1];
      const values = [];
      if (cLoop) {
        const start = Number(cLoop[2]);
        const bound = Number(cLoop[4]);
        const step = Number(cLoop[5] || 1);
        for (let value = start; (cLoop[3] === "<=" ? value <= bound : value < bound) && values.length < 20; value += step) values.push(value);
      } else {
        const start = pyLoop[3] === undefined ? 0 : Number(pyLoop[2]);
        const end = pyLoop[3] === undefined ? Number(pyLoop[2]) : Number(pyLoop[3]);
        const step = Number(pyLoop[4] || 1);
        for (let value = start; (step > 0 ? value < end : value > end) && values.length < 20; value += step) values.push(value);
      }
      if (!values.length) return;
      let closingIndex = activeLines.length;
      if (cLoop) {
        let depth = 0;
        for (let bodyIndex = index; bodyIndex < activeLines.length; bodyIndex += 1) {
          depth += (activeLines[bodyIndex].code.match(/{/g) || []).length;
          depth -= (activeLines[bodyIndex].code.match(/}/g) || []).length;
          if (bodyIndex > index && depth <= 0) {
            closingIndex = bodyIndex;
            break;
          }
        }
      } else {
        const indent = item.indent;
        for (let bodyIndex = index + 1; bodyIndex < activeLines.length; bodyIndex += 1) {
          if (activeLines[bodyIndex].indent <= indent) {
            closingIndex = bodyIndex;
            break;
          }
        }
      }
      if (closingIndex !== index + 2) return;
      for (let bodyIndex = index + 1; bodyIndex < closingIndex; bodyIndex += 1) {
        const update = activeLines[bodyIndex].code.match(/^([A-Za-z_]\w*)\s*(\+=|-=)\s*([A-Za-z_]\w*|-?\d+)\s*;?$/);
        if (!update || typeof knownValues[update[1]] !== "number") continue;
        const operandIsLoop = update[3] === loopVariable;
        const operand = operandIsLoop ? null : Number(update[3]);
        if (!operandIsLoop && !Number.isFinite(operand)) continue;
        const state = [knownValues[update[1]]];
        values.forEach(function (loopValue) {
          const change = operandIsLoop ? loopValue : operand;
          state.push(update[2] === "+=" ? state[state.length - 1] + change : state[state.length - 1] - change);
        });
        statesByLine[activeLines[bodyIndex].lineNumber] = {
          en: "Known-value trace: " + update[1] + " changes from " + state.join(" → ") + " across these literal loop values. This is a static calculation for the recognized simple loop.",
          bn: "নির্দিষ্ট মানের trace: পরিচিত literal loop value অনুযায়ী " + update[1] + "-এর মান " + state.join(" → ") + " হয়। এটি শনাক্ত করা সহজ loop-এর static হিসাব।"
        };
        knownValues[update[1]] = state[state.length - 1];
      }
    });
    return statesByLine;
  }

  function analyzeCodeStructure(code, language) {
    const commentState = { inBlockComment: false };
    const activeLines = code.split(/\r?\n/).map(function (source, index) {
      const clean = stripLineComments(source, language, commentState).trim();
      return clean ? {
        lineNumber: index + 1,
        code: clean,
        indent: source.length - source.trimStart().length
      } : null;
    }).filter(Boolean);
    const loopStateTraces = getLoopStateTraces(activeLines, language);

    const functionNames = new Set();
    const functionDefinitionLines = new Set();
    activeLines.forEach(function (item) {
      const definition = item.code.match(/^\s*(?:def|function)\s+([A-Za-z_]\w*)\s*\(/) ||
        (!/^\s*(?:return|if|for|while|switch|catch|throw|new)\b/.test(item.code) &&
          item.code.match(/^\s*(?:[\w:<>,*&\[\]\s]+)\s+([A-Za-z_]\w*)\s*\([^;]*\)\s*\{?$/));
      if (definition) {
        functionNames.add(definition[1]);
        functionDefinitionLines.add(item.lineNumber);
      }
    });

    const scoredLines = activeLines.map(function (item) {
      const line = item.code;
      let score = 0;
      let reason = "";
      if (/^(?:}\s*)?(?:if|elif|else\s+if|else|switch|case|default)\b/.test(line)) {
        score = 4;
        reason = "This decision controls which path the program follows.";
      }
      if (/^(?:for|while|do)\b/.test(line)) {
        score = Math.max(score, 4);
        reason = "This loop controls how often a central operation is repeated.";
      }
      if (/^return\b/.test(line) && /\S/.test(line.replace(/^return\b/, ""))) {
        score = Math.max(score, 5);
        reason = "This produces the function's result, which is central to its purpose.";
      }
      if (/(?:\+=|-=|\*=|\/=|%=)/.test(line) ||
          (/\b[A-Za-z_]\w*\s*=\s*[^=;]*[+\-*\/%]/.test(line))) {
        score = Math.max(score, 4);
        reason = "This calculation updates a value used by the program's logic.";
      }
      if (/\b(?:print|printf|puts|println|console\.log)\s*\(|\b(?:cout|System\.out)\b/.test(line)) {
        score = Math.max(score, 3);
        reason = "This presents the program's result or an important message.";
      }
      if (/\b(?:input|scanf|cin|nextInt|nextLine|readLine)\s*(?:\(|>>)/.test(line)) {
        score = Math.max(score, 3);
        reason = "This obtains input that drives the program's behavior.";
      }
      const calledNames = /\breturn\b/.test(line) ? line.match(/\b[A-Za-z_]\w*\s*\(/g) || [] : [];
      if (!functionDefinitionLines.has(item.lineNumber) && calledNames.some(function (call) {
        return functionNames.has(call.replace(/\s*\($/, ""));
      })) {
        score = Math.max(score, 6);
        reason = "This recursive call applies the function again to continue solving the problem.";
      }
      return {
        lineNumber: item.lineNumber,
        code: line,
        score: score,
        reason: reason
      };
    });

    const highestScore = scoredLines.reduce(function (highest, item) {
      return Math.max(highest, item.score);
    }, 0);
    const mainLines = highestScore
      ? scoredLines.filter(function (item) {
        return item.score > 0 && item.score >= Math.max(2, highestScore - 1);
      }).slice(0, 5)
      : (scoredLines.length ? [scoredLines[0]] : []);

    return {
      mainLines: mainLines.map(function (item) {
        return {
          lineNumber: item.lineNumber,
          code: item.code,
          reason: item.reason || "This line contributes to the program's main behavior."
        };
      }),
      lineByLine: activeLines.map(function (item) {
        const trace = loopStateTraces[item.lineNumber] || explainTraceLine(item.code, language);
        return {
          lineNumber: item.lineNumber,
          code: item.code,
          explanation: explainActiveLine(item.code, language),
          trace: trace.en,
          traceBangla: trace.bn
        };
      })
    };
  }

  function visualizerLanguage() {
    return localStorage.getItem("bugnex-explanation-language") === "bn" ? "bn" : "en";
  }

  function generateExecutionSteps(code, language) {
    if (!window.BugNexCodeFlow || typeof window.BugNexCodeFlow.trace !== "function") {
      throw new Error("The local trace engine is unavailable. Reload BugNex and try again.");
    }
    const sourceLines = code.split(/\r?\n/);
    const frames = window.BugNexCodeFlow.trace(code, language);
    function firstBranchLine(line) {
      for (let index = line; index < sourceLines.length; index += 1) {
        const candidate = sourceLines[index].trim();
        if (!candidate || /^(?:#|\/\/|\/\*|\*\/)/.test(candidate) || candidate === "{") continue;
        if (/^(?:}|else\b)/.test(candidate)) return null;
        return index + 1;
      }
      return null;
    }
    let output = [];
    return frames.map(function (frame, index) {
      if (/^Output displays /.test(frame.description)) {
        output = output.concat([frame.description.replace(/^Output displays /, "").replace(/\.$/, "")]);
      }
      return {
        line: frame.line,
        source: sourceLines[frame.line - 1] || "",
        description: frame.description,
        values: frame.values || {},
        output: output.slice(),
        branchBodyLine: /^if\b/.test(String(frame.source || "").trim()) ? firstBranchLine(frame.line) : null,
        next: frames[index + 1] || null
      };
    });
  }

  function escapeVisualizerHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function loopCondition(line, values) {
    const condition = line.match(/\b(?:for\s*\([^;]*;\s*|while\s*\(?)([A-Za-z_]\w*)\s*(<=|<|>=|>|==|!=)\s*(-?\d+|[A-Za-z_]\w*)\b/);
    if (!condition || typeof values[condition[1]] !== "number") return "";
    const value = values[condition[1]];
    const bound = /^-?\d+$/.test(condition[3]) ? Number(condition[3]) : values[condition[3]];
    if (typeof bound !== "number") return "";
    const passed = condition[2] === "<" ? value < bound
      : condition[2] === "<=" ? value <= bound
        : condition[2] === ">" ? value > bound
          : condition[2] === ">=" ? value >= bound
            : condition[2] === "==" ? value === bound : value !== bound;
    return condition[1] + " " + condition[2] + " " + bound + " is " + (passed ? "true" : "false");
  }

  function transitionFor(step, next, language) {
    const bangla = language === "bn";
    const lineLabel = bangla ? "লাইন " : "Line ";
    const description = step.description;
    if (!next) return bangla ? "প্রোগ্রামের trace সম্পূর্ণ।" : "The trace is complete.";
    const condition = loopCondition(step.source, step.values);
    if (/while condition is true/.test(description)) {
      if (next.line <= step.line) {
        const nextCondition = loopCondition(next.source, next.values);
        return bangla
          ? "Loop back → " + lineLabel + next.line + " (শর্ত সত্য, loop আবার চলছে)"
          : "Loop back → " + lineLabel + next.line + (nextCondition ? " (" + nextCondition + ", repeating loop)" : " (repeating loop)");
      }
      return bangla
        ? "Loop body-তে প্রবেশ → " + lineLabel + next.line + " (শর্ত সত্য)"
        : "Enter loop body → " + lineLabel + next.line + (condition ? " (" + condition + ")" : " (condition true)");
    }
    if (/while condition is false/.test(description)) {
      return bangla
        ? "শর্ত মিথ্যা → " + lineLabel + next.line + " (loop থেকে বের হচ্ছে)"
        : "Condition false → Jumping to " + lineLabel + next.line + " (exiting loop" + (condition ? "; " + condition : "") + ")";
    }
    if (/Condition is true/.test(description)) {
      return bangla
        ? "শর্ত সত্য → " + lineLabel + next.line + " (if branch নেওয়া হয়েছে)"
        : "Branch taken → " + lineLabel + next.line + " (if condition met)";
    }
    if (/Condition is false/.test(description)) {
      return bangla
        ? "শর্ত মিথ্যা → " + lineLabel + (step.branchBodyLine || next.line) +
          " (branch বাদ; পরের চলমান লাইন " + next.line + ")"
        : "Skipped → " + lineLabel + (step.branchBodyLine || next.line) +
          " (condition false, moving to " + lineLabel + next.line + ")";
    }
    if (/Loop condition is false|Loop finished/.test(description)) {
      return bangla
        ? "শর্ত মিথ্যা → " + lineLabel + next.line + " (loop থেকে বের হচ্ছে)"
        : "Condition false → Jumping to " + lineLabel + next.line + " (exiting loop" + (condition ? "; " + condition : "") + ")";
    }
    if (/Loop iteration/.test(next.description) && next.line < step.line) {
      const nextCondition = loopCondition(next.source, next.values);
      return bangla
        ? "Loop back → " + lineLabel + next.line + " (শর্ত সত্য, loop আবার চলছে)"
        : "Loop back → " + lineLabel + next.line + (nextCondition ? " (" + nextCondition + ", repeating loop)" : " (repeating loop)");
    }
    if (/Loop iteration/.test(next.description) && next.line === step.line) {
      return bangla
        ? "Iteration শুরু → " + lineLabel + next.line + " (পরের loop value)"
        : "Loop iteration starts → " + lineLabel + next.line + " (set the next loop value)";
    }
    if (/Loop iteration/.test(next.description)) {
      return bangla
        ? "Loop body-তে প্রবেশ → " + lineLabel + next.line + " (পরের iteration)"
        : "Enter loop body → " + lineLabel + next.line + " (next iteration)";
    }
    if (next.line <= step.line && /^(for|while)\b/.test(next.source.trim())) {
      const nextCondition = loopCondition(next.source, next.values);
      if (/Loop condition is false|Loop finished|while condition is false/.test(next.description)) {
        return bangla
          ? "Loop-এর exit condition পরীক্ষা → " + lineLabel + next.line + " (শর্ত মিথ্যা)"
          : "Loop exit check → " + lineLabel + next.line + (nextCondition ? " (" + nextCondition + ")" : " (condition false)");
      }
      return bangla
        ? "Loop back → " + lineLabel + next.line + " (শর্ত সত্য, loop আবার চলছে)"
        : "Loop back → " + lineLabel + next.line + (nextCondition ? " (" + nextCondition + ", repeating loop)" : " (repeating loop)");
    }
    return bangla
      ? "পরের ধাপ → " + lineLabel + next.line + " (পরবর্তী statement)"
      : "Next → " + lineLabel + next.line + " (continue to the next statement)";
  }

  function localizedStepDescription(step, language) {
    if (language !== "bn") return step.description;
    const description = step.description;
    let match = description.match(/^Set ([A-Za-z_]\w*) to (.+)\.$/);
    if (match) return match[1] + "-এর মান " + match[2] + " করা হলো।";
    match = description.match(/^Update ([A-Za-z_]\w*) to (.+)\.$/);
    if (match) return match[1] + "-এর মান " + match[2] + " হলো।";
    match = description.match(/^Output displays (.*)\.$/);
    if (match) return "এই লাইন output-এ " + match[1] + " দেখায়।";
    match = description.match(/^Loop iteration (\d+): (.+)\.$/);
    if (match) return "Loop-এর " + match[1] + "তম iteration: " + match[2] + "।";
    match = description.match(/^(?:Loop condition is false|while condition is false)/);
    if (match) return "Loop-এর condition মিথ্যা হয়েছে; loop শেষ।";
    match = description.match(/^Loop finished after (\d+) statically known iteration\(s\); exit the loop\.$/);
    if (match) return "নির্ধারিত " + match[1] + "টি iteration শেষে loop থেকে বের হচ্ছে।";
    match = description.match(/^while condition is true; begin iteration (\d+)\.$/);
    if (match) return "while-এর condition সত্য; " + match[1] + "তম iteration শুরু হচ্ছে।";
    if (/^while condition is false/.test(description)) return "while-এর condition মিথ্যা হয়েছে; loop থেকে বের হচ্ছে।";
    if (/Condition is true/.test(description)) return "শর্ত সত্য; if branch-এর ভেতরে যাচ্ছে।";
    if (/Condition is false/.test(description)) return "শর্ত মিথ্যা; এই branch বাদ যাচ্ছে।";
    if (/^Return /.test(description)) return "এই লাইন function থেকে value ফেরত দেয়।";
    if (/^The loop has /.test(description)) return "Loop-এর iteration সংখ্যা নির্দিষ্টভাবে হিসাব করা হয়েছে।";
    return "এই ধাপটি সীমিত local tracer-এর নিয়ম অনুযায়ী হিসাব করা হয়েছে; এটি native execution নয়।";
  }

  function renderVisualizerSource(sourceLines, activeLine) {
    const sourceView = document.querySelector("#line-source-view");
    if (!sourceView) return;
    sourceView.innerHTML = sourceLines.map(function (line, index) {
      const number = index + 1;
      const isLoop = /^\s*(?:for|while)\b/.test(line);
      const isBranch = /^\s*(?:if|elif|else\s+if|else)\b/.test(line);
      const marker = isLoop ? "↻" : isBranch ? "◇" : "";
      const active = number === activeLine;
      return '<span class="line-source-row' + (active ? " is-active" : "") + '"' + (active ? ' aria-current="step"' : "") + '><b>' +
        (active ? "▶" : marker) + '</b><i>' + number + '</i><code>' + escapeVisualizerHtml(line || " ") + '</code></span>';
    }).join("");
    const active = sourceView.querySelector(".is-active");
    if (active && typeof active.scrollIntoView === "function") active.scrollIntoView({ block: "nearest" });
  }

  function renderExecutionVisualizer() {
    const counter = document.querySelector("#line-step-counter");
    if (!counter) return;
    const language = visualizerLanguage();
    const step = visualizerSteps[visualizerIndex];
    const sourceLines = document.querySelector("#debug-code").value.split(/\r?\n/);
    renderVisualizerSource(sourceLines, step ? step.line : 0);
    counter.textContent = (language === "bn" ? "ধাপ " : "Step ") +
      (step ? visualizerIndex + 1 : 0) + " / " + visualizerSteps.length;
    document.querySelector("#line-prev").disabled = !step || visualizerIndex <= 0;
    document.querySelector("#line-next").disabled = !!step && visualizerIndex >= visualizerSteps.length - 1;
    document.querySelector("#line-play").textContent = visualizerTimer
      ? "Pause"
      : "Auto Play";
    document.querySelector("#line-play").disabled = !visualizerTimer && !!step && visualizerIndex >= visualizerSteps.length - 1;
    document.querySelector("#line-transition").textContent = step
      ? transitionFor(step, step.next, language)
      : (language === "bn" ? "এখনো কোনো transition নেই।" : "No transition yet.");
    document.querySelector("#line-explanation").textContent = step
      ? localizedStepDescription(step, language)
      : (language === "bn" ? "Trace তৈরি করলে প্রতিটি ধাপের ব্যাখ্যা দেখা যাবে।" : "Build a trace to see a step explanation.");
    const variableList = document.querySelector("#line-variable-list");
    const variables = step ? Object.keys(step.values).sort() : [];
    variableList.innerHTML = variables.length
      ? variables.map(function (name) {
        return "<div><dt>" + escapeVisualizerHtml(name) + "</dt><dd>" +
          escapeVisualizerHtml(JSON.stringify(step.values[name])) + "</dd></div>";
      }).join("")
      : '<p class="flow-empty">' + (language === "bn" ? "এই ধাপে কোনো পরিচিত variable value নেই।" : "No known variable values at this step.") + "</p>";
    document.querySelector("#line-output").textContent = step && step.output.length
      ? step.output.join("\n")
      : (language === "bn" ? "এখনো কোনো output নেই।" : "No output yet.");
  }

  let visualizerSteps = [];
  let visualizerIndex = -1;
  let visualizerTimer = null;

  function pauseVisualizer() {
    window.clearInterval(visualizerTimer);
    visualizerTimer = null;
  }

  function invalidateExecutionVisualizer(message) {
    pauseVisualizer();
    visualizerSteps = [];
    visualizerIndex = -1;
    document.querySelector("#line-visualizer-status").textContent = message ||
      (visualizerLanguage() === "bn" ? "Source পরিবর্তিত হয়েছে। নতুন trace তৈরি করতে Next Step চাপুন।" : "Source changed. Select Next Step to build a new trace.");
    document.querySelector("#line-visualizer-status").className = "line-visualizer-status";
    renderExecutionVisualizer();
  }

  function buildExecutionTrace() {
    pauseVisualizer();
    const code = document.querySelector("#debug-code").value;
    try {
      visualizerSteps = generateExecutionSteps(code, document.querySelector("#debug-language").value);
      visualizerIndex = 0;
      document.querySelector("#line-visualizer-status").textContent = visualizerLanguage() === "bn"
        ? "Local trace তৈরি হয়েছে। Source code execute করা হয়নি।"
        : "Local trace ready. Source code was not executed.";
      document.querySelector("#line-visualizer-status").className = "line-visualizer-status success";
      renderExecutionVisualizer();
      return true;
    } catch (error) {
      visualizerSteps = [];
      visualizerIndex = -1;
      document.querySelector("#line-visualizer-status").textContent =
        (error && error.message ? error.message : "The source could not be traced.") + " No execution result was generated.";
      document.querySelector("#line-visualizer-status").className = "line-visualizer-status error";
      renderExecutionVisualizer();
      return false;
    }
  }

  function stepVisualizer(delta) {
    if (!visualizerSteps.length) {
      if (!buildExecutionTrace()) return;
      if (delta > 0) return;
    }
    visualizerIndex = Math.max(0, Math.min(visualizerSteps.length - 1, visualizerIndex + delta));
    renderExecutionVisualizer();
  }

  function getExecutionVisualizerSnapshot() {
    const step = visualizerSteps[visualizerIndex];
    return {
      language: visualizerLanguage(),
      source: document.querySelector("#debug-code").value,
      step: step ? visualizerIndex + 1 : 0,
      totalSteps: visualizerSteps.length,
      activeLine: step ? step.line : null,
      variables: step ? step.values : {},
      output: step ? step.output : [],
      explanation: step ? localizedStepDescription(step, visualizerLanguage()) : "",
      trace: visualizerSteps.map(function (frame, index) {
        return {
          step: index + 1,
          line: frame.line,
          variables: frame.values,
          output: frame.output,
          explanation: localizedStepDescription(frame, visualizerLanguage())
        };
      })
    };
  }

  function toggleVisualizerPlayback() {
    if (visualizerTimer) {
      pauseVisualizer();
      renderExecutionVisualizer();
      return;
    }
    if (!visualizerSteps.length && !buildExecutionTrace()) return;
    if (visualizerIndex >= visualizerSteps.length - 1) visualizerIndex = 0;
    renderExecutionVisualizer();
    visualizerTimer = window.setInterval(function () {
      if (visualizerIndex >= visualizerSteps.length - 1) {
        pauseVisualizer();
      } else {
        visualizerIndex += 1;
      }
      renderExecutionVisualizer();
    }, 850);
    renderExecutionVisualizer();
  }

  document.querySelector("#debug-code").addEventListener("input", function () {
    invalidateExecutionVisualizer();
  });
  document.querySelector("#debug-language").addEventListener("change", function () {
    invalidateExecutionVisualizer(visualizerLanguage() === "bn" ? "Language পরিবর্তিত হয়েছে। নতুন trace তৈরি করতে Next Step চাপুন।" : "Language changed. Select Next Step to build a new trace.");
  });
  document.querySelector("#line-next").addEventListener("click", function () { stepVisualizer(1); });
  document.querySelector("#line-prev").addEventListener("click", function () { stepVisualizer(-1); });
  document.querySelector("#line-play").addEventListener("click", toggleVisualizerPlayback);
  document.querySelector("#line-reset").addEventListener("click", function () {
    pauseVisualizer();
    if (visualizerSteps.length) {
      visualizerIndex = 0;
      renderExecutionVisualizer();
    } else {
      buildExecutionTrace();
    }
  });
  document.addEventListener("keydown", function (event) {
    const target = event.target;
    if (!document.querySelector("#view-debugger").classList.contains("active") ||
        event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented ||
        (target.closest && target.closest("input, textarea, select, [contenteditable='true']"))) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepVisualizer(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepVisualizer(-1);
    }
  });
  window.addEventListener("bugnex-explanation-language-change", renderExecutionVisualizer);

  window.CodeBugDebugger = {
    analyze: analyze,
    analyzeCodeStructure: analyzeCodeStructure,
    generateExecutionSteps: generateExecutionSteps,
    invalidateExecutionVisualizer: invalidateExecutionVisualizer,
    getExecutionVisualizerSnapshot: getExecutionVisualizerSnapshot,
    levels: Object.keys(levelOrder)
  };
})();