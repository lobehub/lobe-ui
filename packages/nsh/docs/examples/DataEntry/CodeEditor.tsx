import { Button, CodeEditor, Flexbox, Segmented } from 'lobe-ui';
import { signal } from 'nsh';

const samples: Record<string, string> = {
  TS: "const theme = 'dark';\nconst radius = 8;",
  Python: 'def greet(name):\n    return "Hi " + name  # hello',
  Rust: 'fn main() {\n    let radius: u32 = 8;\n}',
  SQL: "SELECT name FROM users\nWHERE id = 42 AND name = 'Bob';",
  Go: 'func main() {\n    fmt.Println("Hello", 42)\n}',
};

/** Switch languages, edit highlighted code and revert each draft independently. */
export function Example() {
  const language = signal('TS');
  const drafts = signal(samples);
  const update = (value: string) => drafts.set({ ...drafts(), [language()]: value });
  return (
    <Flexbox gap={10}>
      <Segmented
        block
        options={Object.keys(samples)}
        size="small"
        value={language()}
        onChange={language.set}
      />
      <CodeEditor
        language={language().toLowerCase()}
        value={drafts()[language()]}
        onValueChange={update}
      />
      <Button
        block
        disabled={drafts()[language()] === samples[language()]}
        size="small"
        onClick={() => update(samples[language()])}
      >
        Revert changes
      </Button>
    </Flexbox>
  );
}
