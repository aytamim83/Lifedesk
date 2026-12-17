(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const html = function (value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  };
  const starters = {
    c: "int sumTo(int limit) {\n    int total = 0;\n    for (int i = 1; i <= limit; i++) {\n        total += i;\n    }\n    return total;\n}\nint main() {\n    int result = sumTo(4);\n    if (result > 5) {\n        result = result + 1;\n    }\n    return result;\n}",
    cpp: "int sumTo(int limit) {\n    int total = 0;\n    for (int i = 1; i <= limit; i++) {\n        total += i;\n    }\n    return total;\n}\nint main() {\n    int result = sumTo(4);\n    if (result > 5) {\n        result = result + 1;\n    }\n    return result;\n}",
    java: "class Main {\n    static int sumTo(int limit) {\n        int total = 0;\n        for (int i = 1; i <= limit; i++) {\n            total += i;\n        }\n        return total;\n    }\n    public static void main(String[] args) {\n        int result = sumTo(4);\n        if (result > 5) {\n            result = result + 1;\n        }\n        System.out.println(result);\n    }\n}",
    python: "def sum_to(limit):\n    total = 0\n    for i in range(1, limit + 1):\n        total += i\n    return total\n\nresult = sum_to(4)\nif result > 5:\n    result = result + 1\n"
  };
  let frames = [];
  let current = 0;
  let timer = null;
  let speed = 850;

  function tokenizeExpression(source) {
    const tokens = [];
    const pattern = /\s*(?:(\d+(?:\.\d+)?)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|([A-Za-z_]\w*)|(==|!=|<=|>=|&&|\|\||\+=|-=|\*=|\/=|[+\-*\/%<>()\[\],!.]))/gy;
    let position = 0;
    while (position < source.length) {
      pattern.lastIndex = position;
      const match = pattern.exec(source);
      if (!match) throw new Error("Unsupported expression near: " + source.slice(position, position + 18));
      tokens.push(match[1] || match[2] || match[3] || match[4]);
      position = pattern.lastIndex;
    }
    return tokens;
  }

  function evaluate(source, scope, callFunction) {
    const tokens = tokenizeExpression(source);
    let cursor = 0;
    const precedence = { "||": 1, "or": 1, "&&": 2, "and": 2, "==": 3, "!=": 3, "<": 3, ">": 3, "<=": 3, ">=": 3, "+": 4, "-": 4, "*": 5, "/": 5, "%": 5 };
    function primary() {
      const token = tokens[cursor++];
      if (token === undefined) throw new Error("Expected a value in expression.");
      if (token === "(") {
        const value = expression(0);
        if (tokens[cursor++] !== ")") throw new Error("Unclosed parentheses in expression.");
        return value;
      }
      if (token === "!" || token === "not" || token === "-" || token === "+") {
        const value = primary();
        return token === "!" || token === "not" ? !value : token === "-" ? -Number(value) : Number(value);
      }
      let value;
      if (/^\d/.test(token)) value = Number(token);
      else if (/^["']/.test(token)) {
        value = token[0] === '"' ? JSON.parse(token) : token.slice(1, -1).replace(/\\'/g, "'").replace(/\\\\/g, "\\");
      } else if (token === "true" || token === "True") value = true;
      else if (token === "false" || token === "False") value = false;
      else if (token === "null" || token === "None" || token === "nullptr") value = null;
      else if (/^[A-Za-z_]/.test(token)) {
        if (Object.prototype.hasOwnProperty.call(scope, token)) value = scope[token];
        else if (token === "len" || token === "size" || token === "range") value = { builtin: token };
        else if (callFunction) value = function (args) { return callFunction(token, args); };
        else throw new Error("Cannot trace '" + token + "' because its value is unknown.");
      } else if (token === "[") {
        value = [];
        if (tokens[cursor] !== "]") {
          do { value.push(expression(0)); } while (tokens[cursor] === "," && cursor++);
        }
        if (tokens[cursor++] !== "]") throw new Error("Unclosed array literal.");
      } else {
        throw new Error("Unsupported value '" + token + "'.");
      }
      while (cursor < tokens.length) {
        if (tokens[cursor] === "[") {
          cursor += 1;
          const index = Number(expression(0));
          if (tokens[cursor++] !== "]") throw new Error("Unclosed array index.");
          if (!Array.isArray(value) || !Number.isInteger(index) || index < 0 || index >= value.length) {
            throw new Error("Array index is outside the known values; no runtime result was guessed.");
          }
          value = value[index];
        } else if (tokens[cursor] === ".") {
          cursor += 1;
          const property = tokens[cursor++];
          if (property === "length" && Array.isArray(value)) value = value.length;
          else if ((property === "size" || property === "length") && tokens[cursor] === "(") {
            cursor += 1;
            if (tokens[cursor++] !== ")") throw new Error("Only a no-argument size() call is supported.");
            value = Array.isArray(value) ? value.length : String(value).length;
          } else {
            throw new Error("Unsupported property access '" + property + "'.");
          }
        } else if (tokens[cursor] === "(") {
          cursor += 1;
          const args = [];
          if (tokens[cursor] !== ")") {
            do { args.push(expression(0)); } while (tokens[cursor] === "," && cursor++);
          }
          if (tokens[cursor++] !== ")") throw new Error("Unclosed function call.");
          if (value && value.builtin === "range") {
            if (args.length < 1 || args.length > 3) throw new Error("range() supports one to three numeric arguments.");
            const start = args.length === 1 ? 0 : Number(args[0]);
            const end = Number(args.length === 1 ? args[0] : args[1]);
            const step = Number(args.length === 3 ? args[2] : 1);
            if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(step) || !step) throw new Error("range() needs integer bounds and a non-zero integer step.");
            value = [];
            for (let item = start; step > 0 ? item < end : item > end; item += step) {
              if (value.length >= 100) throw new Error("range() is limited to 100 values.");
              value.push(item);
            }
          } else if (value && value.builtin) {
            value = args.length === 1 && (Array.isArray(args[0]) || typeof args[0] === "string")
              ? args[0].length : (() => { throw new Error("len()/size() needs one known array or string."); })();
          }
          else if (typeof value === "function") value = value(args);
          else throw new Error("This value is not a traceable function.");
        }
        else break;
      }
      return value;
    }
    function expression(minimum) {
      let left = primary();
      while (cursor < tokens.length) {
        const operator = tokens[cursor];
        const rank = precedence[operator];
        if (!rank || rank < minimum) break;
        cursor += 1;
        const right = expression(rank + 1);
        if (operator === "+") left = typeof left === "string" || typeof right === "string" ? String(left) + String(right) : Number(left) + Number(right);
        else if (operator === "-") left = Number(left) - Number(right);
        else if (operator === "*") left = Number(left) * Number(right);
        else if (operator === "/") {
          if (Number(right) === 0) throw new Error("Division by zero is not traced.");
          left = Number(left) / Number(right);
        } else if (operator === "%") {
          if (Number(right) === 0) throw new Error("Remainder by zero is not traced.");
          left = Number(left) % Number(right);
        } else if (operator === "==") left = left === right;
        else if (operator === "!=") left = left !== right;
        else if (operator === "<") left = left < right;
        else if (operator === ">") left = left > right;
        else if (operator === "<=") left = left <= right;
        else if (operator === ">=") left = left >= right;
        else if (operator === "&&" || operator === "and") left = Boolean(left && right);
        else if (operator === "||" || operator === "or") left = Boolean(left || right);
      }
      return left;
    }
    const result = expression(0);
    if (cursor !== tokens.length) throw new Error("Unsupported expression syntax near '" + tokens[cursor] + "'.");
    return result;
  }

  function sourceTokens(code, language) {
    if (language === "python") {
      return code.split(/\r?\n/).map(function (raw, index) {
        const clean = raw.replace(/#.*$/, "").trim();
        return clean ? { text: clean, line: index + 1, indent: raw.length - raw.trimStart().length } : null;
      }).filter(Boolean);
    }
    code = code.replace(/=\s*(?:new\s+\w+\s*\[\s*\]\s*)?\{([^{}]*)\}/g, " = [$1]");
    const result = [];
    let text = "", line = 1, startLine = 1, parens = 0, quote = "", escaped = false, lineComment = false, blockComment = false;
    function push() {
      const value = text.trim();
      if (value) result.push({ text: value, line: startLine, indent: 0 });
      text = "";
      startLine = line;
    }
    for (let index = 0; index < code.length; index += 1) {
      const character = code[index], next = code[index + 1];
      if (lineComment) {
        if (character === "\n") { lineComment = false; push(); line += 1; startLine = line; }
        continue;
      }
      if (blockComment) {
        if (character === "*" && next === "/") { blockComment = false; index += 1; }
        else if (character === "\n") { line += 1; }
        continue;
      }
      if (quote) {
        text += character;
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === quote) quote = "";
        if (character === "\n") line += 1;
        continue;
      }
      if (character === "/" && next === "/") { lineComment = true; index += 1; continue; }
      if (character === "/" && next === "*") { blockComment = true; index += 1; continue; }
      if (character === "#" && !text.trim()) { lineComment = true; continue; }
      if (character === "\"" || character === "'") { quote = character; text += character; continue; }
      if (character === "(") parens += 1;
      if (character === ")") parens -= 1;
      if (character === "{" || character === "}") {
        push();
        result.push({ brace: character, line: line, indent: 0 });
        startLine = line;
      } else if (character === ";" && parens === 0) {
        push();
      } else if (character === "\n") {
        if (parens === 0) push();
        line += 1;
        if (!text) startLine = line;
      } else {
        text += character;
      }
    }
    push();
    return result;
  }

  function parseProgram(tokens, language) {
    let cursor = 0;
    function parseCBlock() {
      const nodes = [];
      while (cursor < tokens.length && tokens[cursor].brace !== "}") {
        const token = tokens[cursor++];
        if (token.brace === "{") {
          nodes.push.apply(nodes, parseCBlock());
          cursor += 1;
          continue;
        }
        if (!token.text) continue;
        if (cursor < tokens.length && tokens[cursor].brace === "{") {
          cursor += 1;
          const body = parseCBlock();
          cursor += 1;
          const header = token.text;
          if (/^(?:else)\b/.test(header)) {
            if (/^else\s+if\b/.test(header)) throw new Error("else-if chains are not supported yet; use separate nested if blocks.");
            const previous = nodes[nodes.length - 1];
            if (!previous || previous.type !== "if") throw new Error("An else block without a matching if is unsupported.");
            previous.elseBody = body;
          } else if (/^if\s*\(/.test(header)) nodes.push({ type: "if", text: header, line: token.line, body: body, elseBody: [] });
          else if (/^for\s*\(/.test(header) || /^while\s*\(/.test(header)) nodes.push({ type: "loop", text: header, line: token.line, body: body });
          else if (/^(?:(?:public|private|protected|final|abstract|static)\s+)*(?:class|struct|namespace)\b/.test(header)) nodes.push({ type: "scope", text: header, line: token.line, body: body });
          else {
            const fn = header.match(/(?:[\w:<>,*&\[\]\s]+\s+)?([A-Za-z_]\w*)\s*\(([^)]*)\)\s*$/);
            if (fn) nodes.push({ type: "function", name: fn[1], params: fn[2], line: token.line, body: body });
            else throw new Error("Unsupported block header on line " + token.line + ": " + header);
          }
        } else if (/^else\b/.test(token.text)) {
        if (/^else\s+if\b/.test(token.text)) throw new Error("else-if chains are not supported yet; use separate nested if blocks.");
          const previous = nodes[nodes.length - 1];
          if (!previous || previous.type !== "if") throw new Error("An else branch without a matching if is unsupported.");
          previous.elseBody = parseCBlock();
        } else {
          if (/^(?:import|package)\b/.test(token.text) || /^using\s+namespace\b/.test(token.text)) continue;
          nodes.push({ type: "statement", text: token.text, line: token.line });
        }
      }
      return nodes;
    }
    if (language !== "python") return parseCBlock();
    function parsePythonBlock(indent) {
      const nodes = [];
      while (cursor < tokens.length) {
        const token = tokens[cursor];
        if (token.indent < indent) break;
        if (token.indent > indent) throw new Error("Unexpected indentation on line " + token.line + ".");
        cursor += 1;
        const header = token.text;
        if (/^else\s*:/.test(header)) {
          const previous = nodes[nodes.length - 1];
          if (!previous || previous.type !== "if") throw new Error("An else branch without a matching if is unsupported.");
          previous.elseBody = parsePythonBlock(tokens[cursor].indent);
        } else if (/^if\b.*:\s*$/.test(header)) {
          if (!tokens[cursor] || tokens[cursor].indent <= indent) throw new Error("The if body is missing on line " + token.line + ".");
          nodes.push({ type: "if", text: header, line: token.line, body: parsePythonBlock(tokens[cursor].indent), elseBody: [] });
        } else if (/^for\b.*:\s*$/.test(header) || /^while\b.*:\s*$/.test(header)) {
          if (!tokens[cursor] || tokens[cursor].indent <= indent) throw new Error("The loop body is missing on line " + token.line + ".");
          nodes.push({ type: "loop", text: header, line: token.line, body: parsePythonBlock(tokens[cursor].indent) });
        } else if (/^def\s+\w+\s*\(.*\)\s*:\s*$/.test(header)) {
          if (!tokens[cursor] || tokens[cursor].indent <= indent) throw new Error("The function body is missing on line " + token.line + ".");
          const fn = header.match(/^def\s+(\w+)\s*\((.*?)\)/);
          nodes.push({ type: "function", name: fn[1], params: fn[2], line: token.line, body: parsePythonBlock(tokens[cursor].indent) });
        } else {
          nodes.push({ type: "statement", text: header, line: token.line });
        }
      }
      return nodes;
    }
    return parsePythonBlock(tokens.length ? tokens[0].indent : 0);
  }

  function trace(code, language) {
    if (!Object.prototype.hasOwnProperty.call(starters, language)) throw new Error("Choose C, C++, Python, or Java.");
    if (!code.trim()) throw new Error("Enter code to trace.");
    if (code.length > 12000 || code.split(/\r?\n/).length > 300) throw new Error("Tracing is limited to 12,000 characters and 300 source lines.");
    const ast = parseProgram(sourceTokens(code, language), language);
    const functions = {};
    function collect(nodes) {
      nodes.forEach(function (node) {
        if (node.type === "function") {
          if (functions[node.name]) throw new Error("Overloaded functions are not supported by this limited tracer.");
          functions[node.name] = node;
        }
        if (node.body) collect(node.body);
        if (node.elseBody) collect(node.elseBody);
      });
    }
    collect(ast);
    const scope = {};
    frames = [];
    let steps = 0, depth = 0;
    function snapshot(local) {
      return JSON.parse(JSON.stringify(local || scope));
    }
    function record(node, description, local) {
      steps += 1;
      if (steps > 500) throw new Error("The trace exceeded 500 steps; reduce the loop or input size.");
      frames.push({ line: node.line, source: node.source || node.text, description: description, values: snapshot(local) });
    }
    function call(name, args) {
      const fn = functions[name];
      if (!fn || depth >= 8) throw new Error("Function '" + name + "' is not defined or exceeds the supported call depth.");
      const local = Object.assign({}, scope);
      const parameters = fn.params.split(",").map(function (part) {
        const match = part.trim().match(/([A-Za-z_]\w*)\s*$/);
        return match ? match[1] : "";
      }).filter(Boolean);
      if (parameters.length !== args.length) throw new Error("Function '" + name + "' needs " + parameters.length + " argument(s).");
      parameters.forEach(function (parameter, index) { local[parameter] = args[index]; });
      depth += 1;
      const result = execute(fn.body, local);
      depth -= 1;
      Object.keys(local).forEach(function (key) {
        if (parameters.indexOf(key) < 0 && Object.prototype.hasOwnProperty.call(scope, key)) scope[key] = local[key];
      });
      return result && result.returned ? result.value : null;
    }
    function evalExpression(expression, local) {
      return evaluate(expression.replace(/\b(?:and|or|not)\b/g, function (word) {
        return { and: "&&", or: "||", not: "!" }[word];
      }), local, call);
    }
    function execute(nodes, local) {
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        if (node.type === "function" || node.type === "scope") continue;
        const text = node.text.trim();
        if (node.type === "if") {
          const condition = text.replace(/^if\s*/, "").replace(/:\s*$/, "");
          const matched = Boolean(evalExpression(condition, local));
          record(node, matched ? "Condition is true; enter this branch." : "Condition is false; skip this branch.", local);
          const outcome = execute(matched ? node.body : node.elseBody, local);
          if (outcome && outcome.returned) return outcome;
          continue;
        }
        if (node.type === "loop") {
          if (/^for\b/.test(text)) {
            const py = text.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/);
            const c = text.match(/^for\s*\(\s*(?:(?:int|long|short|size_t|auto)\s+)?([A-Za-z_]\w*)\s*=\s*(.+?);\s*\1\s*(<=|<|>=|>)\s*(.+?);\s*(?:(?:\+\+\s*\1|\1\s*\+\+|\1\s*--|--\s*\1|\1\s*\+=\s*\d+))\s*\)$/);
            let values = [], variable = "";
            function addLoopValue(value) {
              if (values.length >= 100) throw new Error("Loops are limited to 100 iterations.");
              values.push(value);
            }
            if (py) {
              variable = py[1];
              const range = py[2].match(/^range\(([^)]*)\)$/);
              if (range) {
                const parts = range[1].split(",").map(function (part) { return evalExpression(part.trim(), local); });
                const start = parts.length === 1 ? 0 : Number(parts[0]);
                const end = Number(parts.length === 1 ? parts[0] : parts[1]);
                const step = Number(parts[2] === undefined ? 1 : parts[2]);
                if (!step || !Number.isFinite(step)) throw new Error("range() step must be a non-zero number.");
                for (let value = start; step > 0 ? value < end : value > end; value += step) addLoopValue(value);
              } else {
                const sequence = evalExpression(py[2], local);
                if (!Array.isArray(sequence)) throw new Error("Python for-loops support range() or a known array only.");
                if (sequence.length > 100) throw new Error("Loops are limited to 100 iterations.");
                values = sequence.slice();
              }
            } else if (c) {
              variable = c[1];
              const initial = Number(evalExpression(c[2], local)), bound = Number(evalExpression(c[4], local));
              const condition = c[3], decrement = /--/.test(text), step = decrement ? -1 : Number((text.match(/\+=\s*(\d+)/) || [])[1] || 1);
              if (condition === ">" || condition === ">=") {
                for (let value = initial; condition === ">=" ? value >= bound : value > bound; value += (decrement ? -1 : step)) addLoopValue(value);
              } else {
                for (let value = initial; condition === "<=" ? value <= bound : value < bound; value += step) addLoopValue(value);
              }
            } else {
              throw new Error("Unsupported for-loop form on line " + node.line + ".");
            }
            if (values.length > 100) throw new Error("Loops are limited to 100 iterations.");
            record(node, "The loop has " + values.length + " statically known iteration(s).", local);
            for (let iteration = 0; iteration < values.length; iteration += 1) {
              local[variable] = values[iteration];
              record(node, "Loop iteration " + (iteration + 1) + ": " + variable + " = " + String(values[iteration]) + ".", local);
              const outcome = execute(node.body, local);
              if (outcome && outcome.returned) return outcome;
            }
            if (py) {
              record(node, "Loop finished after " + values.length + " statically known iteration(s); exit the loop.", local);
            } else {
              const cHeader = text.match(/^for\s*\(\s*(?:(?:int|long|short|size_t|auto)\s+)?([A-Za-z_]\w*)\s*=\s*(.+?);\s*\1\s*(<=|<|>=|>)\s*(.+?);\s*(?:(?:\+\+\s*\1|\1\s*\+\+|\1\s*--|--\s*\1|\1\s*\+=\s*\d+))\s*\)$/);
              const decrement = /--/.test(text);
              const increment = decrement ? -1 : Number((text.match(/\+=\s*(\d+)/) || [])[1] || 1);
              const exitValue = values.length
                ? Number(values[values.length - 1]) + increment
                : Number(evalExpression(cHeader[2], local));
              local[variable] = exitValue;
              record(node, "Loop condition is false (" + variable + " = " + exitValue + "); exit the loop.", local);
            }
          } else {
            const condition = text.replace(/^while\s*\(?/, "").replace(/\)?\s*$/, "").replace(/:\s*$/, "");
            let iterations = 0;
            while (evalExpression(condition, local)) {
              if (++iterations > 100) throw new Error("while-loops are limited to 100 iterations.");
              record(node, "while condition is true; begin iteration " + iterations + ".", local);
              const outcome = execute(node.body, local);
              if (outcome && outcome.returned) return outcome;
            }
            record(node, "while condition is false; exit the loop.", local);
          }
          continue;
        }
        const statement = text.replace(/;\s*$/, "").replace(/:\s*$/, "");
        if (/^(?:return)\b/.test(statement)) {
          const expression = statement.replace(/^return\s*/, "");
          const value = expression ? evalExpression(expression, local) : null;
          record(node, "Return " + JSON.stringify(value) + " to the caller.", local);
          return { returned: true, value: value };
        }
        if (/^(?:print|println|printf|System\.out\.println)\s*\(/.test(statement)) {
          const open = statement.indexOf("("), inner = statement.slice(open + 1, statement.lastIndexOf(")"));
          const parts = inner.split(/,(?![^()]*\))/).map(function (part) { return part.trim(); });
          const values = parts.map(function (part) {
            if (/^"%/.test(part)) return null;
            return evalExpression(part, local);
          }).filter(function (value) { return value !== null; });
          record(node, "Output displays " + values.map(String).join(" ") + ".", local);
          continue;
        }
        if (/^(?:std::)?cout\s*<</.test(statement)) {
          const output = statement.replace(/^(?:std::)?cout\s*<</, "").split(/<<|std::endl|endl/).map(function (part) { return part.trim(); }).filter(Boolean)
            .map(function (part) { return evalExpression(part, local); }).map(String);
          record(node, "Output displays " + output.join(" ") + ".", local);
          continue;
        }
        const mutation = statement.match(/^([A-Za-z_]\w*)\.(?:append|push|push_back)\((.*)\)$/);
        if (mutation) {
          const target = local[mutation[1]];
          if (!Array.isArray(target)) throw new Error("'" + mutation[1] + "' is not a known array.");
          target.push(evalExpression(mutation[2], local));
          record(node, "Add an item to " + mutation[1] + ".", local);
          continue;
        }
        const removal = statement.match(/^([A-Za-z_]\w*)\.(?:pop|pop_back)\(\)$/);
        if (removal) {
          const target = local[removal[1]];
          if (!Array.isArray(target) || !target.length) throw new Error("Cannot remove an item from an unknown or empty array.");
          const removed = target.pop();
          record(node, "Remove the final item (" + String(removed) + ") from " + removal[1] + ".", local);
          continue;
        }
        const elementAssignment = statement.match(/^([A-Za-z_]\w*)\s*\[\s*(.+?)\s*\]\s*(=|\+=|-=|\*=|\/=)\s*(.+)$/);
        if (elementAssignment) {
          const target = local[elementAssignment[1]];
          const index = Number(evalExpression(elementAssignment[2], local));
          if (!Array.isArray(target) || !Number.isInteger(index) || index < 0 || index >= target.length) {
            throw new Error("Array index is outside the known values; no runtime result was guessed.");
          }
          const value = evalExpression(elementAssignment[4], local);
          target[index] = elementAssignment[3] === "=" ? value :
            elementAssignment[3] === "+=" ? Number(target[index]) + Number(value) :
              elementAssignment[3] === "-=" ? Number(target[index]) - Number(value) :
                elementAssignment[3] === "*=" ? Number(target[index]) * Number(value) : Number(target[index]) / Number(value);
          record(node, "Update " + elementAssignment[1] + "[" + index + "] to " + JSON.stringify(target[index]) + ".", local);
          continue;
        }
        const assignment = statement.match(/^(?:(?:const|final|static|let|var|int|long|short|float|double|boolean|bool|String|auto|size_t|std::vector<[^>]+>)(?:\s*\[\s*\])?\s+)?([A-Za-z_]\w*)(?:\s*\[\s*\d*\s*\])?\s*(=|\+=|-=|\*=|\/=)\s*(.+)$/);
        const increment = statement.match(/^(?:\+\+\s*([A-Za-z_]\w*)|([A-Za-z_]\w*)\s*(\+\+|--))$/);
        if (assignment) {
          let expression = assignment[3].trim().replace(/^new\s+\w+\s*\[\s*\]\s*/, "").replace(/^\{(.*)\}$/, "[$1]");
          const old = local[assignment[1]];
          if (Object.keys(functions).some(function (name) { return new RegExp("\\b" + name + "\\s*\\(").test(expression); })) {
            record(node, "Evaluate " + assignment[1] + "; a function call may update its value.", local);
          }
          const value = evalExpression(expression, local);
          local[assignment[1]] = assignment[2] === "=" ? value :
            assignment[2] === "+=" ? Number(old) + Number(value) :
              assignment[2] === "-=" ? Number(old) - Number(value) :
                assignment[2] === "*=" ? Number(old) * Number(value) : Number(old) / Number(value);
          record(node, "Set " + assignment[1] + " to " + JSON.stringify(local[assignment[1]]) + ".", local);
          continue;
        }
        if (increment) {
          const name = increment[1] || increment[2];
          const direction = increment[1] || increment[3] === "++" ? 1 : -1;
          local[name] = Number(local[name]) + direction;
          record(node, "Update " + name + " to " + local[name] + ".", local);
          continue;
        }
        const callExpression = statement.match(/^([A-Za-z_]\w*)\s*\((.*)\)$/);
        if (callExpression && functions[callExpression[1]]) {
          const args = callExpression[2] ? callExpression[2].split(",").map(function (item) { return evalExpression(item.trim(), local); }) : [];
          record(node, "Call function " + callExpression[1] + ".", local);
          call(callExpression[1], args);
          continue;
        }
        throw new Error("Unsupported syntax on line " + node.line + ": " + statement);
      }
      return null;
    }
    const entry = functions.main;
    if (entry) {
      const topLevel = ast.filter(function (node) { return node.type !== "function"; });
      execute(topLevel, scope);
      const args = entry.params.trim() ? entry.params.split(",").map(function (parameter) {
        return /\[\]/.test(parameter) ? [] : 0;
      }) : [];
      call("main", args);
    } else {
      execute(ast, scope);
    }
    if (!frames.length) throw new Error("No executable statements were found in the supported subset.");
    return frames;
  }

  function explain(frame, depth, language) {
    const descriptions = {
      en: depth === "advanced"
        ? frame.description + " This state is derived by the limited tracer's own expression rules; it is not native execution or compiler instrumentation."
        : frame.description + " Watch how this step changes the values listed beside the source.",
      bn: depth === "advanced"
        ? frame.description + " এই state সীমিত tracer-এর নির্দিষ্ট expression rule দিয়ে হিসাব করা; এটি native execution বা compiler instrumentation নয়।"
        : frame.description + " এই ধাপে পাশে দেখানো value কীভাবে বদলায় তা লক্ষ্য করুন।"
    };
    return descriptions[language] || descriptions.en;
  }

  function render() {
    if (!frames.length) return;
    const frame = frames[current];
    const source = $("#flow-code").value.split(/\r?\n/);
    const language = $("#flow-language").value;
    const lang = localStorage.getItem("bugnex-explanation-language") === "bn" ? "bn" : "en";
    const detail = $("#flow-depth").value;
    $("#flow-source").innerHTML = source.map(function (line, index) {
      return '<span class="' + (index + 1 === frame.line ? "flow-active-line" : "") + '"><b>' + (index + 1) + '</b>' + html(line || " ") + '</span>';
    }).join("");
    const values = Object.keys(frame.values).sort().map(function (name) {
      return '<div><dt>' + html(name) + '</dt><dd>' + html(JSON.stringify(frame.values[name])) + '</dd></div>';
    }).join("");
    $("#flow-variables").innerHTML = values || '<p class="flow-empty">No variables have a known value at this step.</p>';
    $("#flow-explanation").textContent = explain(frame, detail, lang);
    $("#flow-position").textContent = "STEP " + (current + 1) + " / " + frames.length + " · LINE " + frame.line + " · " + language.toUpperCase();
    $("#flow-previous").disabled = current === 0;
    $("#flow-next").disabled = current === frames.length - 1;
    $("#flow-play").disabled = !!timer || current === frames.length - 1;
    $("#flow-pause").disabled = !timer;
  }

  function move(delta) {
    current = Math.max(0, Math.min(frames.length - 1, current + delta));
    render();
  }

  function pause() {
    window.clearInterval(timer);
    timer = null;
  }

  function startTrace() {
    pause();
    $("#flow-status").textContent = "";
    try {
      frames = trace($("#flow-code").value, $("#flow-language").value);
      current = 0;
      $("#flow-status").textContent = "Static trace ready. Source is not executed.";
      $("#flow-status").className = "flow-status success";
      render();
    } catch (error) {
      frames = [];
      $("#flow-source").textContent = $("#flow-code").value;
      $("#flow-variables").innerHTML = '<p class="flow-empty">No values shown because the trace could not be completed.</p>';
      $("#flow-position").textContent = "TRACE NOT AVAILABLE";
      $("#flow-explanation").textContent = "";
      $("#flow-status").textContent = error.message + " No execution result was generated.";
      $("#flow-status").className = "flow-status error";
      $("#flow-previous").disabled = true;
      $("#flow-next").disabled = true;
    }
  }

  function invalidateTrace(message) {
    pause();
    frames = [];
    $("#flow-source").textContent = "";
    $("#flow-variables").innerHTML = '<p class="flow-empty">Values appear after a supported trace is built.</p>';
    $("#flow-position").textContent = "NO TRACE YET";
    $("#flow-explanation").textContent = "";
    $("#flow-status").textContent = message;
    $("#flow-status").className = "flow-status";
    $("#flow-play").disabled = true;
    $("#flow-pause").disabled = true;
    $("#flow-previous").disabled = true;
    $("#flow-next").disabled = true;
  }
  $("#flow-code").addEventListener("input", function () {
    invalidateTrace("Source changed. Build a new static trace before viewing values.");
  });
  $("#flow-language").addEventListener("change", function () {
    $("#flow-code").value = starters[this.value];
    invalidateTrace("Language changed. Build a new static trace.");
  });
  $("#flow-trace").addEventListener("click", startTrace);
  $("#flow-next").addEventListener("click", function () { move(1); });
  $("#flow-previous").addEventListener("click", function () { move(-1); });
  $("#flow-reset").addEventListener("click", function () {
    pause();
    current = 0;
    if (!frames.length) startTrace();
    else render();
  });
  $("#flow-play").addEventListener("click", function () {
    if (!frames.length) startTrace();
    if (frames.length < 2) return;
    render();
    timer = window.setInterval(function () {
      if (current >= frames.length - 1) { pause(); render(); }
      else move(1);
    }, speed);
    render();
  });
  $("#flow-pause").addEventListener("click", function () { pause(); render(); });
  $("#flow-speed").addEventListener("change", function () {
    speed = Number(this.value);
    if (timer) {
      pause();
      $("#flow-play").click();
    }
  });
  $("#flow-depth").addEventListener("change", render);
  window.addEventListener("storage", function (event) {
    if (event.key === "bugnex-explanation-language" && frames.length) render();
  });
  window.addEventListener("bugnex-explanation-language-change", function () {
    if (frames.length) render();
  });

  window.BugNexCodeFlow = { trace: trace, load: startTrace };
  $("#flow-code").value = starters.c;
})();
