const { describe, beforeEach, afterEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("PowerShell upstream syntax and folding regressions", () => {
  let editor;

  beforeEach(async () => {
    await lumine.packages.activatePackage("language-powershell");
    editor = await lumine.workspace.open();
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.powershell"));
  });

  afterEach(() => editor?.destroy());

  for (const [name, text] of [
    ["region", "#region Utilities\nGet-ChildItem .\n#endregion\n"],
    ["signature", "# SIG # Begin signature block\n# SignatureData\n# SIG # End signature block\n"],
    ["help", "<#\n.SYNOPSIS\nExample help\n#>\nGet-ChildItem .\n"],
  ]) {
    it(`folds a ${name} comment block`, async () => {
      editor.setText(text);
      assert.equal(await editor.whenGrammarSettled(), true);
      editor.foldBufferRow(0);
      assert.equal(editor.isFoldedAtBufferRow(0), true);
    });
  }

  for (const text of [
    "git log -- foo.txt\n",
    "tar -xf -\n",
    "tool --output=file -A5 first,second &\n",
  ]) {
    it(`parses native arguments in ${text.trim()}`, async () => {
      editor.setText(text);
      assert.equal(await editor.whenGrammarSettled(), true);
      const root = editor.getSyntaxNodeAtBufferPosition([0, 0], (node) => !node.parent);
      assert.equal(root.hasError, false);
      assert.equal(root.descendantsOfType("command").length, 1);
      if (text.includes("&")) {
        assert.equal(root.descendantsOfType("background_operator").length, 1);
      }
    });
  }
});
