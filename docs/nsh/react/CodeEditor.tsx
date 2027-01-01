import { Button, CodeEditor, Flexbox, Segmented } from '@lobehub/ui';
import { useState } from 'react';

const samples: Record<string, string> = {
  TS: "const theme = 'dark';\nconst radius = 8;",
  Python: 'def greet(name):\n    return "Hi " + name  # hello',
  Rust: 'fn main() {\n    let radius: u32 = 8;\n}',
  SQL: "SELECT name FROM users\nWHERE id = 42 AND name = 'Bob';",
  Go: 'func main() {\n    fmt.Println("Hello", 42)\n}',
};

export function Example() {
  const [language, setLanguage] = useState('TS');
  const [drafts, setDrafts] = useState(samples);
  const update = (value: string) => setDrafts((prev) => ({ ...prev, [language]: value }));
  return (
    <Flexbox gap={10}>
      <Segmented
        block
        options={Object.keys(samples)}
        size="small"
        value={language}
        onChange={setLanguage}
      />
      <CodeEditor
        language={language.toLowerCase()}
        value={drafts[language]}
        onValueChange={update}
      />
      <Button
        block
        disabled={drafts[language] === samples[language]}
        size="small"
        onClick={() => update(samples[language])}
      >
        Revert changes
      </Button>
    </Flexbox>
  );
}
