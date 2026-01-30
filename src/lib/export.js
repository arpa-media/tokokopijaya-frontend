/**
 * CSV export + print helpers (no deps)
 */

function escapeCsvValue(v) {
  const s = String(v ?? "");
  // If contains quote, comma, or newline => wrap in quotes and escape quotes
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function downloadCsv(filename, rows, meta = {}) {
  const data = Array.isArray(rows) ? rows : [];
  const cols = data.length ? Object.keys(data[0]) : [];

  const headerLines = [];
  if (meta?.title) headerLines.push(`# ${meta.title}`);
  if (meta?.range) headerLines.push(`# Range: ${meta.range}`);
  if (headerLines.length) headerLines.push(""); // blank line

  const csvLines = [];
  csvLines.push(cols.map(escapeCsvValue).join(","));
  for (const r of data) {
    csvLines.push(cols.map((c) => escapeCsvValue(r?.[c])).join(","));
  }

  const blob = new Blob([headerLines.join("\n") + (headerLines.length ? "\n" : "") + csvLines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || "export.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Open a new window and print HTML.
 * @param {string} htmlBody - HTML string (body inner content)
 * @param {object} opts
 * @param {string} opts.title
 */
export function printHtml(htmlBody, opts = {}) {
  const w = window.open("", "_blank");
  if (!w) return;

  const title = opts?.title || "Print";
  w.document.open();
  w.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; padding: 16px; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        ${htmlBody || ""}
        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  w.document.close();
}
