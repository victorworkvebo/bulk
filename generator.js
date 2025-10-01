const fs = require("fs-extra");
const path = require("path");
const Handlebars = require("handlebars");
const { program } = require("commander");
const chalk = require("chalk");
const slugify = require("slugify");

class BulkWebGenerator {
  constructor() {
    this.outputBase = "./output";
    this.templatesPath = "./templates";
    this.dataPath = "./data";
  }

  async generateLibraryMode(siteName, productCount) {
    console.log(chalk.blue("Starting Library Mode Generation..."));
    const outputDir = path.join(this.outputBase, siteName);
    await fs.ensureDir(outputDir);
    
    // Create basic index.html
    const html = `<!DOCTYPE html>
<html>
<head>
    <title>${siteName}</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-100">
    <div class="container mx-auto p-8">
        <h1 class="text-4xl font-bold text-blue-600">${siteName}</h1>
        <p class="mt-4">Site generated with ${productCount} products</p>
    </div>
</body>
</html>`;
    
    await fs.writeFile(path.join(outputDir, "index.html"), html);
    console.log(chalk.green(`Site generated at: ${outputDir}`));
  }
}

program
  .option("--mode <type>", "Generation mode", "library")
  .option("--products <number>", "Number of products", "20")
  .option("--siteName <name>", "Site name", "MyShop")
  .parse(process.argv);

const options = program.opts();
const generator = new BulkWebGenerator();

generator.generateLibraryMode(options.siteName, parseInt(options.products))
  .catch(err => console.error(chalk.red("Error:", err.message)));
