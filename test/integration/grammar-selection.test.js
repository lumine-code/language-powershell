const { describe, beforeEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("PowerShell grammar selection", () => {
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-powershell");
  });

  it("selects executable scripts and PowerShell data formats", () => {
    for (const extension of ["ps1", "psm1", "psd1", "pssc", "psrc"])
      assert.equal(
        lumine.grammars.selectGrammar(`sample.${extension}`, "@{ Name = 'sample' }").scopeName,
        "source.powershell",
      );
  });

  it("leaves XML formatting and type definitions to the XML grammar", () => {
    const grammar = lumine.grammars.grammarForScopeName("source.powershell");
    assert.ok(!grammar.fileTypes.includes("ps1xml"));
    assert.notEqual(
      lumine.grammars.selectGrammar("Custom.Format.ps1xml", "<Configuration/>").scopeName,
      "source.powershell",
    );
  });
});
