// one article with every element a prose class styles: headings, a lead, a paragraph with code,
// a link and emphasis, lists with one nested, a code block, a quotation, a table, a rule, a key
// and small print. It has no classes of its own but the lead's, which the typography plugin
// names, so what shows is the class around it. short is its start, for a class made for a few
// lines of text
export function ProseSample({ anchor, short = false }: { anchor: string; short?: boolean }) {
  return (
    <>
      <h1>Setting type for the web</h1>
      <p className="lead">
        A page is read before it is looked at, so the text gets its sizes, its measure and its
        rhythm first, and everything else is fitted around them.
      </p>
      <p>
        Start with the body. Give it a size in <code>rem</code>, a line height near <code>1.6</code>
        , and a <a href={`#${anchor}`}>measure</a> of 60 to 75 characters. A heading is{' '}
        <strong>heavier</strong> and set tighter, and a word is <em>picked out</em> with emphasis,
        not with size.
      </p>
      <h2>The scale</h2>
      <p>The sizes step up from the body by a ratio, and each has a job:</p>
      <ul>
        <li>
          <strong>Small</strong> is for captions and notes
        </li>
        <li>
          <strong>Base</strong> is the body, and most of the page
          <ul>
            <li>a long line wants more line height</li>
            <li>a short one wants less</li>
          </ul>
        </li>
        <li>
          <strong>Large</strong> sizes are the headings, each a step apart
        </li>
      </ul>
      {!short && (
        <>
          <h3>Choosing a ratio</h3>
          <ol>
            <li>Pick the body size</li>
            <li>Multiply by the ratio for each step up</li>
            <li>Round to a whole pixel</li>
          </ol>
          <pre>
            <code>{`:root {
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
}`}</code>
          </pre>
          <blockquote>
            <p>
              Typography exists to honor content. The rest is a matter of taking away what gets in
              its way.
            </p>
          </blockquote>
          <h4>Common ratios</h4>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Ratio</th>
                <th>Suits</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Major second</td>
                <td>1.125</td>
                <td>dense pages with many sizes</td>
              </tr>
              <tr>
                <td>Major third</td>
                <td>1.25</td>
                <td>pages that are mostly read</td>
              </tr>
            </tbody>
          </table>
          <hr />
          <p>
            Press <kbd>Tab</kbd> to move through the links. <small>Sizes are in rems.</small>
          </p>
        </>
      )}
    </>
  );
}
