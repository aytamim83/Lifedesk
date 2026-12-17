/* Local reference data: examples are educational snippets, never executed. */
(function () {
  const examples = {
    c: [
      ["Missing semicolon", "int count = 3\nprintf(\"%d\", count);", "int count = 3;\nprintf(\"%d\", count);", "C statements need a semicolon terminator.", "Check the end of each declaration and statement."],
      ["Undeclared variable", "total = 12;\nprintf(\"%d\", total);", "int total = 12;\nprintf(\"%d\", total);", "A name must be declared before it is used.", "Declare variables with an appropriate type before use."],
      ["Missing stdio header", "int main(void) {\n    printf(\"Hi\");\n}", "#include <stdio.h>\nint main(void) {\n    printf(\"Hi\");\n}", "printf is declared by the standard input/output header.", "Include the header for each library function you use."],
      ["Wrong printf format", "int age = 20;\nprintf(\"%s\", age);", "int age = 20;\nprintf(\"%d\", age);", "%s expects a character pointer, not an integer.", "Match each format specifier to the argument's type."],
      ["Assignment in condition", "if (ready = 1) {\n    start();\n}", "if (ready == 1) {\n    start();\n}", "A single equals assigns a value and makes the condition true.", "Use == for comparison; enable compiler warnings."],
      ["Array index out of bounds", "int values[3] = {1, 2, 3};\nvalues[3] = 4;", "int values[3] = {1, 2, 3};\nvalues[2] = 4;", "Three elements have valid indices 0 through 2.", "Use index < length, and remember indexing starts at zero."],
      ["Loop off-by-one", "for (int i = 0; i <= 5; i++) {\n    use(i);\n}", "for (int i = 0; i < 5; i++) {\n    use(i);\n}", "The <= condition visits index 5 too, often one beyond a 5-item array.", "Trace first and last loop values against valid indices."],
      ["Uninitialized variable", "int total;\ntotal += 4;", "int total = 0;\ntotal += 4;", "An automatic local variable has an indeterminate value until initialized.", "Give variables a meaningful initial value before reading them."],
      ["Null pointer dereference", "int *ptr = NULL;\n*ptr = 7;", "int value = 7;\nint *ptr = &value;", "NULL does not point to a usable object.", "Check pointers and ensure their target is alive before dereferencing."],
      ["Missing return value", "int add(int a, int b) {\n    int sum = a + b;\n}", "int add(int a, int b) {\n    return a + b;\n}", "A non-void function promises to return a value.", "Review every path through a value-returning function."],
      ["Wrong scanf argument", "int age;\nscanf(\"%d\", age);", "int age;\nscanf(\"%d\", &age);", "scanf needs the address where it can store the input.", "Pass an address for each destination and check the return value."],
      ["String compared with ==", "if (name == \"Ada\") {\n    greet();\n}", "if (strcmp(name, \"Ada\") == 0) {\n    greet();\n}", "Array names decay to addresses; == does not compare text contents.", "Use strcmp from string.h for C string content comparison."],
      ["Missing string header", "int same = strcmp(a, b) == 0;", "#include <string.h>\nint same = strcmp(a, b) == 0;", "strcmp is declared in string.h.", "Include the standard header that declares each function."],
      ["Integer division truncation", "int average = 5 / 2;", "double average = 5.0 / 2.0;", "Integer operands produce an integer result, discarding the fraction.", "Convert at least one operand to floating point before division."],
      ["Wrong main signature", "void main() {\n    return;\n}", "int main(void) {\n    return 0;\n}", "Hosted C programs use main returning int.", "Use int main(void) or int main(int argc, char **argv)."]
    ],
    cpp: [
      ["Missing semicolon", "int count = 3\nstd::cout << count;", "int count = 3;\nstd::cout << count;", "C++ statements need a semicolon terminator.", "Check the end of each declaration and statement."],
      ["Missing iostream header", "int main() {\n    std::cout << \"Hi\";\n}", "#include <iostream>\nint main() {\n    std::cout << \"Hi\";\n}", "std::cout is declared by the iostream header.", "Include the standard header for each library feature."],
      ["Missing std namespace", "#include <iostream>\nint main() {\n    cout << \"Hi\";\n}", "#include <iostream>\nint main() {\n    std::cout << \"Hi\";\n}", "cout belongs to the std namespace.", "Qualify standard library names with std::."],
      ["Assignment in condition", "if (ready = true) {\n    start();\n}", "if (ready == true) {\n    start();\n}", "A single equals assigns; the condition may always be true.", "Use == when comparing values and enable compiler warnings."],
      ["Array index out of bounds", "int values[3] = {1, 2, 3};\nvalues[3] = 4;", "int values[3] = {1, 2, 3};\nvalues[2] = 4;", "The valid indices for three elements are 0, 1, and 2.", "Prefer std::array or std::vector and check their size."],
      ["Loop off-by-one", "for (int i = 0; i <= 5; ++i) {\n    use(i);\n}", "for (int i = 0; i < 5; ++i) {\n    use(i);\n}", "The inclusive bound can access one element past the end.", "Use a strict less-than bound for zero-based collections."],
      ["Uninitialized variable", "int total;\ntotal += 4;", "int total = 0;\ntotal += 4;", "Reading an uninitialized local variable has undefined behavior.", "Initialize variables at declaration or use a safe container."],
      ["Null pointer dereference", "int* ptr = nullptr;\n*ptr = 7;", "int value = 7;\nint* ptr = &value;", "nullptr is not a valid object to dereference.", "Check pointer validity and prefer references or smart pointers."],
      ["Missing return value", "int add(int a, int b) {\n    int sum = a + b;\n}", "int add(int a, int b) {\n    return a + b;\n}", "A function declared to return int must provide a result.", "Return a value on every path from a non-void function."],
      ["Wrong cin destination", "int age;\nstd::cin << age;", "int age;\nstd::cin >> age;", "The extraction operator >> reads input; << writes output.", "Remember: cin uses >> and cout uses <<."],
      ["String compared by identity", "if (name == \"Ada\") {\n    greet();\n}", "if (name == std::string(\"Ada\")) {\n    greet();\n}", "Comparing a C string pointer to a literal compares addresses.", "Use std::string for text and compare its values."],
      ["Integer division truncation", "double average = 5 / 2;", "double average = 5.0 / 2.0;", "Both operands are integers, so division truncates before conversion.", "Make an operand floating point before dividing."],
      ["Missing vector header", "std::vector<int> scores;", "#include <vector>\nstd::vector<int> scores;", "std::vector is declared in the vector header.", "Include the standard header for each library type."],
      ["Dangling reference", "int& result() {\n    int value = 3;\n    return value;\n}", "int result() {\n    int value = 3;\n    return value;\n}", "The local variable stops existing when the function returns.", "Do not return references or pointers to local variables."],
      ["Signed and unsigned comparison", "std::size_t n = items.size();\nfor (int i = 0; i < n; ++i) use(i);", "for (std::size_t i = 0; i < items.size(); ++i) use(i);", "Comparing signed and unsigned values can cause warnings and surprises.", "Use the container's size_type for its indices."]
    ],
    python: [
      ["Missing colon", "if score > 10\n    print(\"Great!\")", "if score > 10:\n    print(\"Great!\")", "Python uses a colon to begin an indented suite.", "Add a colon after if, for, while, def, and class headers."],
      ["Unexpected indentation", "def greet():\nprint(\"Hello\")", "def greet():\n    print(\"Hello\")", "The function body must be indented beneath its definition.", "Use consistent four-space indentation for each code block."],
      ["Assignment instead of comparison", "if score = 10:\n    print(\"ten\")", "if score == 10:\n    print(\"ten\")", "A single equals is assignment syntax, not a condition.", "Use == to compare values in a condition."],
      ["Undefined variable", "print(total)\ntotal = 5", "total = 5\nprint(total)", "Python executes statements from top to bottom; total is not defined yet.", "Assign a name before using it."],
      ["Wrong range boundary", "for i in range(1, 5):\n    print(i)", "for i in range(1, 6):\n    print(i)", "range excludes its stop value, so this prints 1 through 4.", "Remember that range(start, stop) stops before stop."],
      ["List index out of range", "items = [\"a\", \"b\", \"c\"]\nprint(items[3])", "items = [\"a\", \"b\", \"c\"]\nprint(items[2])", "A three-item list has valid indices 0, 1, and 2.", "Use len(items) - 1 for the last index or iterate directly."],
      ["Mutable default argument", "def add_item(item, items=[]):\n    items.append(item)\n    return items", "def add_item(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items", "Default objects are created once and shared across calls.", "Use None as the default for mutable parameters."],
      ["Local variable scope", "count = 0\ndef increase():\n    count += 1", "count = 0\ndef increase():\n    global count\n    count += 1", "Assignment inside a function makes count local unless declared otherwise.", "Prefer returning updated values; use global only when appropriate."],
      ["Mixing tabs and spaces", "def greet():\n\tname = \"Ada\"\n    print(name)", "def greet():\n    name = \"Ada\"\n    print(name)", "Inconsistent indentation can raise TabError or IndentationError.", "Configure your editor to insert spaces consistently."],
      ["Missing parentheses", "print \"hello\"", "print(\"hello\")", "Python 3 treats print as a function.", "Use function-call parentheses in Python 3."],
      ["String and integer concatenation", "age = 20\nprint(\"Age: \" + age)", "age = 20\nprint(\"Age: \" + str(age))", "The + operator cannot concatenate a string and an integer.", "Convert values with str() or use an f-string."],
      ["Infinite loop condition", "count = 0\nwhile count < 3:\n    print(count)", "count = 0\nwhile count < 3:\n    print(count)\n    count += 1", "count never changes, so the loop condition stays true.", "Ensure each loop makes progress toward its stopping condition."],
      ["Missing return statement", "def double(value):\n    result = value * 2", "def double(value):\n    result = value * 2\n    return result", "A function without return gives None to its caller.", "Return the result explicitly when a function should produce a value."],
      ["Incorrect dictionary key", "person = {\"name\": \"Ada\"}\nprint(person[\"Name\"])", "person = {\"name\": \"Ada\"}\nprint(person[\"name\"])", "Dictionary keys are exact and case-sensitive.", "Check spelling and casing; use .get() for optional keys."],
      ["Division by zero", "average = total / count", "average = total / count if count else 0", "When count is zero the division raises ZeroDivisionError.", "Validate denominators before division and decide what zero means."]
    ],
    java: [
      ["Missing semicolon", "int count = 3\nSystem.out.println(count);", "int count = 3;\nSystem.out.println(count);", "Java statements normally end with a semicolon.", "Check each declaration and statement for its terminator."],
      ["Missing class wrapper", "public static void main(String[] args) {\n    System.out.println(\"Hi\");\n}", "class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hi\");\n    }\n}", "Java methods must be declared inside a class.", "Place methods and fields inside a class declaration."],
      ["Incorrect main signature", "public void main(String[] args) {\n    run();\n}", "public static void main(String[] args) {\n    run();\n}", "The standard application entry point is public and static.", "Use the exact main signature expected by the Java launcher."],
      ["Assignment in condition", "if (ready = true) {\n    start();\n}", "if (ready == true) {\n    start();\n}", "Assignment changes ready; Java conditions require a boolean expression.", "Use == for primitive comparison or a boolean directly."],
      ["String comparison with ==", "if (name == \"Ada\") {\n    greet();\n}", "if (\"Ada\".equals(name)) {\n    greet();\n}", "== checks whether references are identical, not text contents.", "Use equals() to compare String values."],
      ["Array index out of bounds", "int[] values = {1, 2, 3};\nSystem.out.println(values[3]);", "int[] values = {1, 2, 3};\nSystem.out.println(values[2]);", "A three-item array uses indices 0, 1, and 2.", "Keep indices below array.length."],
      ["Loop off-by-one", "for (int i = 0; i <= values.length; i++) {\n    use(values[i]);\n}", "for (int i = 0; i < values.length; i++) {\n    use(values[i]);\n}", "At i == length, the index is already outside the array.", "Use < length rather than <= length."],
      ["Uninitialized local variable", "int total;\nSystem.out.println(total);", "int total = 0;\nSystem.out.println(total);", "Java requires local variables to be definitely assigned before reading.", "Initialize local variables before their first use."],
      ["Missing return value", "static int add(int a, int b) {\n    int sum = a + b;\n}", "static int add(int a, int b) {\n    return a + b;\n}", "A method declared int must return an integer on every path.", "Review all paths through non-void methods."],
      ["Non-static method from static context", "class App {\n    void greet() {}\n    static void start() { greet(); }\n}", "class App {\n    static void greet() {}\n    static void start() { greet(); }\n}", "A static method has no instance to call an instance method on.", "Create an object or make the method static when appropriate."],
      ["Null pointer access", "String name = null;\nSystem.out.println(name.length());", "String name = \"Ada\";\nSystem.out.println(name.length());", "Calling a method on null raises NullPointerException.", "Validate references or use an appropriate null-safe design."],
      ["Integer division truncation", "double average = 5 / 2;", "double average = 5.0 / 2.0;", "Integer division happens before assignment to double.", "Use a floating-point operand to preserve the fraction."],
      ["Public class filename mismatch", "public class Student {}\n// saved as Main.java", "public class Main {}\n// saved as Main.java", "A public top-level class must match the source filename.", "Name the file after the public class."],
      ["Missing import", "ArrayList<String> names = new ArrayList<>();", "import java.util.ArrayList;\nArrayList<String> names = new ArrayList<>();", "ArrayList belongs to java.util and is not imported automatically.", "Import library classes or use their fully qualified names."],
      ["Integer parsing input", "int age = Integer.parseInt(\"twenty\");", "int age = Integer.parseInt(\"20\");", "The text does not represent a valid integer, causing NumberFormatException.", "Validate input and handle parsing exceptions."]
    ]
  };
  const languageNames = { c: "C", cpp: "C++", python: "Python", java: "Java" };
  window.ERROR_LIBRARY = Object.keys(examples).reduce(function (all, language) {
    examples[language].forEach(function (item, index) {
      all.push({ id: language + "-" + (index + 1), language: language, languageName: languageNames[language], name: item[0], incorrect: item[1], corrected: item[2], explanation: item[3], why: item[3], prevent: item[4] });
    });
    return all;
  }, []);
})();