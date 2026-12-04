/**
 * ==============================================================================
 * Program: app.js
 * Programmer: Ethan-da-Tech-Wizard
 * Last Modified: November 21, 2026
 * Purpose: Client-side Universal Schema & Data Converter Engine.
 *          Parses JSON, CSV, TSV, YAML, and XML input.
 *          Converts dynamically to JSON Schema (Draft-07), TypeScript Interfaces,
 *          Python Pydantic V2 Models, Formatted YAML, XML, and CSV.
 * ==============================================================================
 */

(function () {
  "use strict";

  // Elements
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const folderInput = document.getElementById("folder-input");
  const filePills = document.getElementById("file-pills");
  const rawInput = document.getElementById("raw-input");
  const rawOutput = document.getElementById("raw-output");
  const targetFormat = document.getElementById("target-format");
  const strictModeToggle = document.getElementById("strict-mode");
  const btnConvert = document.getElementById("btn-convert");
  const btnCopy = document.getElementById("btn-copy");
  const btnDownload = document.getElementById("btn-download");
  const btnSample = document.getElementById("btn-sample");
  const btnClear = document.getElementById("btn-clear");
  const inputStat = document.getElementById("input-stat");
  const outputStat = document.getElementById("output-stat");
  const formatStat = document.getElementById("format-stat");
  const toast = document.getElementById("toast");

  let uploadedFiles = [];

  // ----------------------------------------------------------------------------
  // UI & Event Handlers
  // ----------------------------------------------------------------------------
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
  }

  // Dropzone drag-and-drop
  ["dragenter", "dragover"].forEach(eventName => {
    dropzone.addEventListener(eventName, e => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach(eventName => {
    dropzone.addEventListener(eventName, e => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
    });
  });

  dropzone.addEventListener("drop", e => {
    const files = Array.from(e.dataTransfer.files);
    handleIncomingFiles(files);
  });

  dropzone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", e => handleIncomingFiles(Array.from(e.target.files)));
  folderInput.addEventListener("change", e => handleIncomingFiles(Array.from(e.target.files)));

  function handleIncomingFiles(files) {
    if (!files.length) return;
    uploadedFiles = files;
    renderFilePills();
    // Read the first file into rawInput automatically
    const primaryFile = files[0];
    const reader = new FileReader();
    reader.onload = ev => {
      rawInput.value = ev.target.result;
      updateStats();
      showToast(`Loaded ${primaryFile.name} (${files.length} total files)`);
    };
    reader.readAsText(primaryFile);
  }

  function renderFilePills() {
    filePills.textContent = "";
    uploadedFiles.slice(0, 8).forEach((f, idx) => {
      const pill = document.createElement("div");
      pill.className = "file-pill";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = "📄 " + f.name;

      const removeSpan = document.createElement("span");
      removeSpan.className = "file-pill-remove";
      removeSpan.dataset.idx = String(idx);
      removeSpan.textContent = "✕";

      pill.appendChild(nameSpan);
      pill.appendChild(document.createTextNode(" "));
      pill.appendChild(removeSpan);
      filePills.appendChild(pill);
    });
    if (uploadedFiles.length > 8) {
      const more = document.createElement("div");
      more.className = "file-pill";
      more.textContent = `+${uploadedFiles.length - 8} more files`;
      filePills.appendChild(more);
    }

    filePills.querySelectorAll(".file-pill-remove").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const idx = parseInt(btn.dataset.idx, 10);
        uploadedFiles.splice(idx, 1);
        renderFilePills();
      });
    });
  }

  // Quick Sample Button
  btnSample.addEventListener("click", () => {
    const sampleData = {
      product_id: 1042,
      sku: "WIZ-PRO-99",
      name: "Quantum Computing Development Kit",
      price: 249.99,
      in_stock: true,
      categories: ["Hardware", "SDK", "Enterprise"],
      dimensions: {
        width_cm: 24.5,
        height_cm: 15.0,
        depth_cm: 4.2,
        weight_kg: 1.15
      },
      tags: [
        { id: "T1", label: "Recommended" },
        { id: "T2", label: "New Arrival" }
      ],
      support_tier: null
    };
    rawInput.value = JSON.stringify(sampleData, null, 2);
    uploadedFiles = [];
    filePills.textContent = "";
    updateStats();
    showToast("Sample loaded! Click 'Convert Now'");
  });

  btnClear.addEventListener("click", () => {
    rawInput.value = "";
    rawOutput.value = "";
    uploadedFiles = [];
    filePills.textContent = "";
    updateStats();
  });

  rawInput.addEventListener("input", updateStats);

  function updateStats() {
    const inLen = rawInput.value.length;
    inputStat.textContent = inLen ? `Input: ${(inLen / 1024).toFixed(1)} KB` : "Input: 0 KB";
    const detected = detectFormat(rawInput.value);
    formatStat.textContent = `Detected: ${detected.toUpperCase()}`;
  }

  // ----------------------------------------------------------------------------
  // Universal Parsers & Format Detection
  // ----------------------------------------------------------------------------
  function detectFormat(text) {
    const trimmed = text.trim();
    if (!trimmed) return "none";
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      return "json";
    }
    if (trimmed.startsWith("<") && trimmed.endsWith(">")) {
      return "xml";
    }
    const lines = trimmed.split("\n");
    if (lines.length > 1 && lines[0].includes(",") && lines[1].includes(",")) {
      return "csv";
    }
    if (lines.length > 1 && lines[0].includes("\t")) {
      return "tsv";
    }
    if (lines.some(l => /^[a-zA-Z0-9_-]+\s*:\s*.+/.test(l))) {
      return "yaml";
    }
    return "json";
  }

  function parseInputToJS(text) {
    const trimmed = text.trim();
    if (!trimmed) throw new Error("Input payload is empty.");
    const format = detectFormat(trimmed);

    if (format === "json") {
      return JSON.parse(trimmed);
    } else if (format === "csv" || format === "tsv") {
      const sep = format === "tsv" ? "\t" : ",";
      return parseCSV(trimmed, sep);
    } else if (format === "xml") {
      return parseXML(trimmed);
    } else if (format === "yaml") {
      return parseSimpleYAML(trimmed);
    }
    // Fallback try JSON
    return JSON.parse(trimmed);
  }

  function parseCSV(text, sep = ",") {
    const lines = text.trim().split("\n").map(l => l.trim()).filter(Boolean);
    if (!lines.length) return [];
    const headers = lines[0].split(sep).map(h => h.trim().replace(/^["']|["']$/g, ""));
    const records = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(sep).map(p => p.trim().replace(/^["']|["']$/g, ""));
      const obj = {};
      headers.forEach((h, idx) => {
        const val = parts[idx] !== undefined ? parts[idx] : "";
        // Auto typecast
        if (val === "true") obj[h] = true;
        else if (val === "false") obj[h] = false;
        else if (val !== "" && !isNaN(val)) obj[h] = Number(val);
        else obj[h] = val;
      });
      records.push(obj);
    }
    return records;
  }

  function parseXML(text) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, "text/xml");
    if (doc.querySelector("parsererror")) {
      throw new Error("Invalid XML document.");
    }
    function nodeToObj(node) {
      if (node.nodeType === Node.TEXT_NODE) return node.textContent.trim();
      const obj = {};
      if (node.attributes && node.attributes.length) {
        for (let i = 0; i < node.attributes.length; i++) {
          const attr = node.attributes[i];
          obj["@" + attr.name] = attr.value;
        }
      }
      for (let i = 0; i < node.childNodes.length; i++) {
        const child = node.childNodes[i];
        if (child.nodeType === Node.ELEMENT_NODE) {
          const name = child.nodeName;
          const val = nodeToObj(child);
          if (obj[name]) {
            if (!Array.isArray(obj[name])) obj[name] = [obj[name]];
            obj[name].push(val);
          } else {
            obj[name] = val;
          }
        }
      }
      return obj;
    }
    return nodeToObj(doc.documentElement);
  }

  function parseSimpleYAML(text) {
    const lines = text.split("\n");
    const root = {};
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const colonIdx = trimmed.indexOf(":");
      if (colonIdx > 0) {
        const key = trimmed.slice(0, colonIdx).trim();
        let val = trimmed.slice(colonIdx + 1).trim();
        if (val === "true") val = true;
        else if (val === "false") val = false;
        else if (val !== "" && !isNaN(val)) val = Number(val);
        root[key] = val;
      }
    }
    return root;
  }

  // ----------------------------------------------------------------------------
  // Converters
  // ----------------------------------------------------------------------------
  function generateJsonSchema(data, strict = false) {
    function infer(val) {
      if (val === null || val === undefined) return { type: "null" };
      if (Array.isArray(val)) {
        if (!val.length) return { type: "array", items: {} };
        // Merge items schema
        const merged = infer(val[0]);
        for (let i = 1; i < val.length; i++) {
          mergeSchemas(merged, infer(val[i]));
        }
        return { type: "array", items: merged };
      }
      if (typeof val === "object") {
        const properties = {};
        for (const [k, v] of Object.entries(val)) {
          properties[k] = infer(v);
        }
        const objSchema = { type: "object", properties };
        if (strict) {
          objSchema.required = Object.keys(properties);
        }
        return objSchema;
      }
      if (typeof val === "number") {
        return Number.isInteger(val) ? { type: "integer" } : { type: "number" };
      }
      if (typeof val === "boolean") return { type: "boolean" };
      if (typeof val === "string") return { type: "string" };
      return { type: "string" };
    }

    function mergeSchemas(base, next) {
      if (!base || !next) return;
      if (base.type === "object" && next.type === "object") {
        base.properties = base.properties || {};
        for (const [k, v] of Object.entries(next.properties || {})) {
          if (!base.properties[k]) base.properties[k] = v;
          else mergeSchemas(base.properties[k], v);
        }
      }
    }

    const schema = {
      $schema: "http://json-schema.org/draft-07/schema#",
      title: "GeneratedSchema",
      description: "Auto-inferred schema generated by Universal Schema Converter",
      ...infer(data)
    };
    return JSON.stringify(schema, null, 2);
  }

  function generateTypeScript(data, rootName = "Root") {
    const interfaces = new Map();

    function formatInterfaceName(str) {
      return str.charAt(0).toUpperCase() + str.slice(1).replace(/[^a-zA-Z0-9]/g, "");
    }

    function inferType(val, keyName) {
      if (val === null || val === undefined) return "any";
      if (Array.isArray(val)) {
        if (!val.length) return "any[]";
        const itemType = inferType(val[0], keyName + "Item");
        return `${itemType}[]`;
      }
      if (typeof val === "object") {
        const ifaceName = formatInterfaceName(keyName);
        const props = [];
        for (const [k, v] of Object.entries(val)) {
          const t = inferType(v, k);
          props.push(`  ${k}: ${t};`);
        }
        interfaces.set(ifaceName, `export interface ${ifaceName} {\n${props.join("\n")}\n}`);
        return ifaceName;
      }
      if (typeof val === "number") return "number";
      if (typeof val === "boolean") return "boolean";
      if (typeof val === "string") return "string";
      return "any";
    }

    inferType(data, rootName);
    return Array.from(interfaces.values()).reverse().join("\n\n");
  }

  function generatePydantic(data, rootName = "RootModel") {
    const models = new Map();

    function formatClassName(str) {
      return str.charAt(0).toUpperCase() + str.slice(1).replace(/[^a-zA-Z0-9]/g, "");
    }

    function inferType(val, keyName) {
      if (val === null || val === undefined) return "Optional[Any]";
      if (Array.isArray(val)) {
        if (!val.length) return "List[Any]";
        const itemType = inferType(val[0], keyName + "Item");
        return `List[${itemType}]`;
      }
      if (typeof val === "object") {
        const clsName = formatClassName(keyName);
        const fields = [];
        for (const [k, v] of Object.entries(val)) {
          const t = inferType(v, k);
          fields.push(`    ${k}: ${t}`);
        }
        models.set(clsName, `class ${clsName}(BaseModel):\n${fields.join("\n")}`);
        return clsName;
      }
      if (typeof val === "number") return Number.isInteger(val) ? "int" : "float";
      if (typeof val === "boolean") return "bool";
      if (typeof val === "string") return "str";
      return "Any";
    }

    inferType(data, rootName);

    const header = [
      "# Generated by Universal Schema Converter",
      "from typing import List, Optional, Any, Dict",
      "from pydantic import BaseModel\n"
    ].join("\n");

    return header + "\n" + Array.from(models.values()).reverse().join("\n\n");
  }

  function generateYAML(data, indent = 0) {
    const sp = "  ".repeat(indent);
    if (data === null || data === undefined) return "null\n";
    if (Array.isArray(data)) {
      if (!data.length) return "[]\n";
      return data.map(item => {
        if (typeof item === "object" && item !== null) {
          const inner = generateYAML(item, indent + 1).trim();
          return `${sp}- ${inner}`;
        }
        return `${sp}- ${item}`;
      }).join("\n") + "\n";
    }
    if (typeof data === "object") {
      return Object.entries(data).map(([k, v]) => {
        if (typeof v === "object" && v !== null) {
          return `${sp}${k}:\n${generateYAML(v, indent + 1)}`;
        }
        return `${sp}${k}: ${typeof v === "string" ? `"${v}"` : v}`;
      }).join("\n") + "\n";
    }
    return `${data}\n`;
  }

  function generateCSV(data) {
    const list = Array.isArray(data) ? data : [data];
    if (!list.length) return "";
    const headers = Array.from(new Set(list.flatMap(item => Object.keys(item))));
    const rows = [headers.join(",")];
    for (const item of list) {
      const vals = headers.map(h => {
        const val = item[h];
        if (val === undefined || val === null) return "";
        const str = typeof val === "object" ? JSON.stringify(val) : String(val);
        return str.includes(",") ? `"${str.replace(/"/g, '""')}"` : str;
      });
      rows.push(vals.join(","));
    }
    return rows.join("\n");
  }

  function generateXML(data, rootTag = "root") {
    function toXML(val, tag) {
      if (val === null || val === undefined) return `<${tag}/>`;
      if (Array.isArray(val)) {
        return val.map(item => toXML(item, tag)).join("\n");
      }
      if (typeof val === "object") {
        const inner = Object.entries(val).map(([k, v]) => toXML(v, k)).join("\n");
        return `<${tag}>\n${inner}\n</${tag}>`;
      }
      return `<${tag}>${val}</${tag}>`;
    }
    return `<?xml version="1.0" encoding="UTF-8"?>\n` + toXML(data, rootTag);
  }

  // ----------------------------------------------------------------------------
  // Convert Action Execution
  // ----------------------------------------------------------------------------
  btnConvert.addEventListener("click", performConversion);

  // Keyboard shortcut: Cmd/Ctrl + Enter
  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      performConversion();
    }
  });

  function performConversion() {
    try {
      const parsedData = parseInputToJS(rawInput.value);
      const target = targetFormat.value;
      const isStrict = strictModeToggle.checked;
      let outputText = "";

      switch (target) {
        case "json-schema":
          outputText = generateJsonSchema(parsedData, isStrict);
          break;
        case "typescript":
          outputText = generateTypeScript(parsedData);
          break;
        case "pydantic":
          outputText = generatePydantic(parsedData);
          break;
        case "json-pretty":
          outputText = JSON.stringify(parsedData, null, 2);
          break;
        case "json-min":
          outputText = JSON.stringify(parsedData);
          break;
        case "yaml":
          outputText = generateYAML(parsedData);
          break;
        case "csv":
          outputText = generateCSV(parsedData);
          break;
        case "xml":
          outputText = generateXML(parsedData);
          break;
        default:
          outputText = generateJsonSchema(parsedData, isStrict);
      }

      rawOutput.value = outputText;
      const outLen = outputText.length;
      outputStat.textContent = `Output: ${(outLen / 1024).toFixed(1)} KB`;
      showToast("Conversion successful! ✨");
    } catch (err) {
      rawOutput.value = `Error: ${err.message}`;
      showToast("Error parsing input ⚠️");
    }
  }

  // Copy to Clipboard
  btnCopy.addEventListener("click", () => {
    if (!rawOutput.value) return;
    navigator.clipboard.writeText(rawOutput.value).then(() => {
      showToast("Copied to clipboard! 📋");
    });
  });

  // Download Output File
  btnDownload.addEventListener("click", () => {
    if (!rawOutput.value) return;
    const target = targetFormat.value;
    let filename = "converted_schema.json";
    let mime = "application/json";

    if (target === "typescript") {
      filename = "types.ts";
      mime = "text/typescript";
    } else if (target === "pydantic") {
      filename = "models.py";
      mime = "text/x-python";
    } else if (target === "yaml") {
      filename = "data.yaml";
      mime = "text/yaml";
    } else if (target === "csv") {
      filename = "data.csv";
      mime = "text/csv";
    } else if (target === "xml") {
      filename = "data.xml";
      mime = "application/xml";
    }

    const blob = new Blob([rawOutput.value], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}! 💾`);
  });

  // Initial update
  updateStats();
})();
