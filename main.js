const { program } = require("commander");
const fs = require("fs");

// === Custom Exception Classes ===
class InputFileNotSpecifiedError extends Error {
  constructor() {
    super("Please, specify input file using -i or --input");
    this.name = "InputFileNotSpecifiedError";
  }
}

class InputFileNotFoundError extends Error {
  constructor(path) {
    super(`Cannot find input file: ${path}`);
    this.name = "InputFileNotFoundError";
  }
}

class InvalidJSONError extends Error {
  constructor(message) {
    super(`Invalid JSON format: ${message}`);
    this.name = "InvalidJSONError";
  }
}

class FileWriteError extends Error {
  constructor(path, message) {
    super(`Error writing to file "${path}": ${message}`);
    this.name = "FileWriteError";
  }
}

// === Commander setup ===
program
  .requiredOption("-i, --input <path>", "Path to input JSON file")
  .option("-o, --output <path>", "Path to output file")
  .option("-d, --display", "Display output in console")
  .option("-s, --survived", "Show only passengers who survived")
  .option("-a, --age", "Show passenger age");

program.parse(process.argv);
const options = program.opts();

// === Main logic with error handling ===
try {
  if (!options.input) {
    throw new InputFileNotSpecifiedError();
  }

  if (!fs.existsSync(options.input)) {
    throw new InputFileNotFoundError(options.input);
  }

  let rawData;
  try {
    rawData = fs.readFileSync(options.input, "utf8");
  } catch (err) {
    throw new InputFileNotFoundError(options.input);
  }

  let data;
  try {
    data = JSON.parse(rawData);
  } catch (err) {
    throw new InvalidJSONError(err.message);
  }

  // === Apply filters ===
  if (options.survived) {
    data = data.filter((p) => p.Survived == 1);
  }

  // === Format result ===
  const result = data
    .map((p) => {
      let line = `${p.Name}`;
      if (options.age && p.Age !== undefined) {
        line += ` ${p.Age}`;
      }
      line += ` ${p.Ticket}`;
      return line;
    })
    .join("\n");

  // === Display output ===
  if (options.display) {
    console.log(result);
  }

  // === Write to output file ===
  if (options.output) {
    try {
      fs.writeFileSync(options.output, result, "utf8");
    } catch (err) {
      throw new FileWriteError(options.output, err.message);
    }
  }
} catch (err) {
  if (err instanceof Error) {
    console.error(`❌ ${err.name}: ${err.message}`);
  } else {
    console.error("❌ Unknown error:", err);
  }
  process.exit(1);
}
