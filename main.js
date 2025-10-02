const { program } = require("commander");
const fs = require("fs");

program
  .requiredOption("-i, --input <path>", "Path to input JSON file")
  .option("-o, --output <path>", "Path to output file")
  .option("-d, --display", "Display output in console")
  .option("-s, --survived", "Show only passengers who survived")
  .option("-a, --age", "Show passenger age");

program.parse(process.argv);
const options = program.opts();

// Перевірка наявності input
if (!options.input) {
  console.error("Please, specify input file");
  process.exit(1);
}
if (!fs.existsSync(options.input)) {
  console.error("Cannot find input file");
  process.exit(1);
}

// Читаємо JSON
const rawData = fs.readFileSync(options.input, "utf8");
let data = JSON.parse(rawData);

// Фільтр по виживших
if (options.survived) {
  data = data.filter((p) => p.Survived == 1);
}

// Формуємо результат
let result = data.map((p) => {
  let line = `${p.Name}`;
  if (options.age && p.Age !== undefined) {
    line += ` ${p.Age}`;
  }
  line += ` ${p.Ticket}`;
  return line;
}).join("\n");

// Вивід у консоль
if (options.display) {
  console.log(result);
}

// Запис у файл
if (options.output) {
  fs.writeFileSync(options.output, result, "utf8");
}