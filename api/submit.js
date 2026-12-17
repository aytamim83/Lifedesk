const WANDBOX_LIST_URL = "https://wandbox.org/api/list.json";
const WANDBOX_COMPILE_URL = "https://wandbox.org/api/compile.json";
const MAX_CODE_LENGTH = 30000;
const MAX_STDIN_LENGTH = 10000;
const COMPILER_LIST_TIMEOUT_MS = 6000;
const COMPILE_TIMEOUT_MS = 18000;
const COMPILER_CACHE_MS = 5 * 60 * 1000;
const LANGUAGES = {
  c: { name: "C", preferredCompiler: "gcc-head-c", compilerPrefix: "gcc-" },
  cpp: { name: "C++", preferredCompiler: "gcc-head", compilerPrefix: "gcc-" },
  python: { name: "Python", compilerPrefix: "cpython-" },
  java: { name: "Java", compilerPrefix: "openjdk-" }
};
let compilerCache = { compilers: null, cachedAt: 0 };

function sendJson(res, statusCode, payload) {
  res.status(statusCode).json(payload);
}

function parseBody(body) {
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch (error) {
      throw new Error("Request body must be valid JSON.");
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Request body must be a JSON object.");
  }
  return body;
}

async function requestJson(url, options, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(function () { controller.abort(); }, timeoutMs);
  try {
    const requestOptions = Object.assign({}, options, { signal: controller.signal });
    const response = await fetch(url, requestOptions);
    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch (error) {
      throw new Error("The execution service returned an invalid response.");
    }
    return { response: response, data: data };
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error("The execution service timed out.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function postJson(url, payload, timeoutMs) {
  return requestJson(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload)
  }, timeoutMs);
}

function compareCompilerVersions(first, second) {
  const firstVersion = String(first.version || first.name).match(/\d+/g) || [];
  const secondVersion = String(second.version || second.name).match(/\d+/g) || [];
  const length = Math.max(firstVersion.length, secondVersion.length);
  for (let index = 0; index < length; index += 1) {
    const firstPart = Number(firstVersion[index] || 0);
    const secondPart = Number(secondVersion[index] || 0);
    if (firstPart !== secondPart) return secondPart - firstPart;
  }
  return String(first.name).localeCompare(String(second.name));
}

async function getWandboxCompilers() {
  if (compilerCache.compilers && Date.now() - compilerCache.cachedAt < COMPILER_CACHE_MS) {
    return compilerCache.compilers;
  }

  const result = await requestJson(WANDBOX_LIST_URL, {
    method: "GET",
    headers: { Accept: "application/json" }
  }, COMPILER_LIST_TIMEOUT_MS);
  if (!result.response.ok) {
    throw new Error("Could not retrieve available Wandbox compilers (HTTP " + result.response.status + ").");
  }
  if (!Array.isArray(result.data)) {
    throw new Error("Wandbox returned an invalid compiler list.");
  }
  compilerCache = { compilers: result.data, cachedAt: Date.now() };
  return compilerCache.compilers;
}

async function selectWandboxCompiler(language) {
  const configuration = LANGUAGES[language];
  const compilers = await getWandboxCompilers();
  const candidates = compilers.filter(function (compiler) {
    return compiler && compiler.language === configuration.name &&
      typeof compiler.name === "string" && compiler.name.indexOf(configuration.compilerPrefix) === 0;
  });
  const preferred = candidates.find(function (compiler) {
    return compiler.name === configuration.preferredCompiler;
  });
  const selected = preferred || candidates.sort(compareCompilerVersions)[0];
  if (!selected) {
    throw new Error("No active Wandbox compiler is available for " + configuration.name + ".");
  }
  return selected.name;
}

function makeWandboxErrorResponse(data) {
  const output = [data.compiler_error, data.program_error]
    .filter(function (message) { return typeof message === "string" && message.trim(); })
    .join("\n");
  return {
    status: "error",
    output: output || "Wandbox reported a failed execution (status " + String(data.status) + ")."
  };
}

function maskJavaNonCode(source) {
  const masked = source.split("");
  let state = "code";
  let escaped = false;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    const next = source[index + 1];
    const afterNext = source[index + 2];
    if (state === "line-comment") {
      if (character === "\n") state = "code";
      else masked[index] = " ";
      continue;
    }
    if (state === "block-comment") {
      if (character === "*" && next === "/") {
        masked[index] = " ";
        masked[index + 1] = " ";
        index += 1;
        state = "code";
      } else if (character !== "\n") {
        masked[index] = " ";
      }
      continue;
    }
    if (state === "string" || state === "character") {
      if (character !== "\n") masked[index] = " ";
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if ((state === "string" && character === "\"") || (state === "character" && character === "'")) state = "code";
      continue;
    }
    if (state === "text-block") {
      if (character === "\"" && next === "\"" && afterNext === "\"") {
        masked[index] = " ";
        masked[index + 1] = " ";
        masked[index + 2] = " ";
        index += 2;
        state = "code";
      } else if (character !== "\n") {
        masked[index] = " ";
      }
      continue;
    }
    if (character === "/" && next === "/") {
      masked[index] = " ";
      masked[index + 1] = " ";
      index += 1;
      state = "line-comment";
    } else if (character === "/" && next === "*") {
      masked[index] = " ";
      masked[index + 1] = " ";
      index += 1;
      state = "block-comment";
    } else if (character === "\"" && next === "\"" && afterNext === "\"") {
      masked[index] = " ";
      masked[index + 1] = " ";
      masked[index + 2] = " ";
      index += 2;
      state = "text-block";
    } else if (character === "\"") {
      masked[index] = " ";
      state = "string";
    } else if (character === "'") {
      masked[index] = " ";
      state = "character";
    }
  }
  return masked.join("");
}

function normalizeJavaMainClass(code) {
  const masked = maskJavaNonCode(code);
  const declaration = /\bclass\s+([A-Za-z_$][\w$]*)/.exec(masked);
  const edits = [];
  if (declaration && declaration[1] !== "Main") {
    const className = declaration[1];
    const escapedName = className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const identifier = new RegExp("(^|[^A-Za-z0-9_$])(" + escapedName + ")(?![A-Za-z0-9_$])", "g");
    let match;
    while ((match = identifier.exec(masked)) !== null) {
      const start = match.index + match[1].length;
      edits.push({ start: start, end: start + className.length, replacement: "Main" });
    }
  }

  const publicModifier = /\bpublic(?=\s+(?:(?:abstract|final|sealed|non-sealed)\s+)*class\b)/.exec(masked);
  if (publicModifier) {
    edits.push({
      start: publicModifier.index,
      end: publicModifier.index + "public".length,
      replacement: ""
    });
  }

  let normalized = code;
  edits.sort(function (first, second) { return second.start - first.start; });
  edits.forEach(function (edit) {
    normalized = normalized.slice(0, edit.start) + edit.replacement + normalized.slice(edit.end);
  });
  return normalized;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { message: "Use POST to submit code." });
  }

  let payload;
  try {
    payload = parseBody(req.body);
  } catch (error) {
    return sendJson(res, 400, { message: error.message });
  }

  const selectedLanguage = LANGUAGES[payload.language];
  if (!selectedLanguage) {
    return sendJson(res, 400, { message: "Choose C, C++, Java, or Python." });
  }
  if (typeof payload.code !== "string" || !payload.code.trim()) {
    return sendJson(res, 400, { message: "Enter some code before submitting." });
  }
  if (payload.code.length > MAX_CODE_LENGTH) {
    return sendJson(res, 413, { message: "Code must be 30,000 characters or fewer." });
  }
  if (payload.stdin !== undefined && typeof payload.stdin !== "string") {
    return sendJson(res, 400, { message: "Custom input must be text." });
  }
  const stdin = payload.stdin || "";
  if (stdin.length > MAX_STDIN_LENGTH) {
    return sendJson(res, 413, { message: "Custom input must be 10,000 characters or fewer." });
  }

  let compiler;
  try {
    compiler = await selectWandboxCompiler(payload.language);
  } catch (error) {
    return sendJson(res, 502, { message: error.message || "Could not retrieve an available compiler." });
  }
  let execution;
  try {
    const source = payload.language === "java" ? normalizeJavaMainClass(payload.code) : payload.code;
    execution = await postJson(WANDBOX_COMPILE_URL, {
      compiler: compiler,
      code: source,
      stdin: stdin
    }, COMPILE_TIMEOUT_MS);
  } catch (error) {
    return sendJson(res, 502, { message: error.message || "Could not contact the execution service." });
  }

  if (!execution.response.ok) {
    const upstreamMessage = execution.data && execution.data.message;
    const statusCode = execution.response.status === 429 ? 503 : 502;
    return sendJson(res, statusCode, {
      message: upstreamMessage || "The execution service rejected the request (HTTP " + execution.response.status + ")."
    });
  }

  if (!execution.data || typeof execution.data !== "object" || Array.isArray(execution.data)) {
    return sendJson(res, 502, { message: "Wandbox returned an invalid execution response." });
  }

  if (String(execution.data.status) !== "0") {
    return sendJson(res, 200, makeWandboxErrorResponse(execution.data));
  }

  return sendJson(res, 200, {
    status: "success",
    output: typeof execution.data.program_output === "string" ? execution.data.program_output : ""
  });
};
