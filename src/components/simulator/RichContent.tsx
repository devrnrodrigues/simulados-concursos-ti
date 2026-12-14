import { ImageOff } from 'lucide-react';
import { Fragment, useState } from 'react';
import type { CodeBlock, QuestionImage, QuestionTable } from '../../types/exam';

export function SafeQuestionImage({
  image,
  inline = false,
}: {
  image: QuestionImage;
  inline?: boolean;
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    if (inline) {
      return (
        <span className="mx-1 inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs text-amber-800">
          <ImageOff className="h-3.5 w-3.5 shrink-0" />
          <span>[{image.alt}]</span>
        </span>
      );
    }

    return (
      <figure className="my-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <div className="flex items-center gap-2 font-medium">
          <ImageOff className="h-4 w-4 shrink-0" />
          <span>Imagem indisponível no momento</span>
        </div>
        <p className="mt-1 text-amber-700">{image.alt}</p>
      </figure>
    );
  }

  if (inline) {
    return (
      <img
        src={image.src}
        alt={image.alt}
        onError={() => setHasError(true)}
        className="mx-1 inline-block max-h-7 align-middle"
      />
    );
  }

  return (
    <figure className="my-4">
      <img
        src={image.src}
        alt={image.alt}
        onError={() => setHasError(true)}
        className="max-h-96 rounded-lg border border-slate-200 bg-white object-contain p-2"
      />
      {image.caption && (
        <figcaption className="mt-1.5 text-xs text-slate-500">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
}

export function QuestionTableView({ table }: { table: QuestionTable }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-100 text-xs font-semibold text-slate-700">
          <tr>
            {table.headers.map((header, index) => (
              <th key={index} className="border-b border-slate-200 px-3 py-2">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-3 py-2 text-slate-700">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {table.caption && (
        <p className="border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
          {table.caption}
        </p>
      )}
    </div>
  );
}

export function CodeBlockView({ block }: { block: CodeBlock }) {
  return (
    <div className="my-3 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-400">
        <span className="font-mono uppercase">{block.language}</span>
        {block.caption && <span>{block.caption}</span>}
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-100 sm:text-sm">
        <code>{block.content}</code>
      </pre>
    </div>
  );
}

interface RichStatementProps {
  statement: string;
  images?: QuestionImage[];
  tables?: QuestionTable[];
  codeBlock?: CodeBlock;
  codeBlocks?: CodeBlock[];
  isLarge?: boolean;
}

export function RichStatement({
  statement,
  images = [],
  tables = [],
  codeBlock,
  codeBlocks = [],
  isLarge = false,
}: RichStatementProps) {
  const allCodeBlocks = codeBlock ? [codeBlock, ...codeBlocks] : codeBlocks;
  const usedImageIndices = new Set<number>();
  const usedTableIndices = new Set<number>();
  const usedCodeIndices = new Set<number>();

  const parts = statement.split(/(\{\{(?:img|table|code):\d+\}\})/g);

  return (
    <div
      className={`space-y-2 leading-relaxed text-slate-800 ${
        isLarge ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
      }`}
    >
      <div className="whitespace-pre-line">
        {parts.map((part, index) => {
          const match = part.match(/^\{\{(img|table|code):(\d+)\}\}$/);
          if (!match) {
            return <Fragment key={index}>{part}</Fragment>;
          }

          const [, kind, rawIdx] = match;
          const itemIndex = Number(rawIdx);

          if (kind === 'img') {
            const img =
              images.find((i) => i.inlineIndex === itemIndex) ??
              images[itemIndex];
            if (!img) {
              return null;
            }
            usedImageIndices.add(images.indexOf(img));
            return (
              <SafeQuestionImage
                key={index}
                image={img}
                inline={img.placement === 'inline'}
              />
            );
          }

          if (kind === 'table') {
            const tbl =
              tables.find((t) => t.inlineIndex === itemIndex) ??
              tables[itemIndex];
            if (!tbl) {
              return null;
            }
            usedTableIndices.add(tables.indexOf(tbl));
            return <QuestionTableView key={index} table={tbl} />;
          }

          const blk =
            allCodeBlocks.find((c) => c.inlineIndex === itemIndex) ??
            allCodeBlocks[itemIndex];
          if (!blk) {
            return null;
          }
          usedCodeIndices.add(allCodeBlocks.indexOf(blk));
          return <CodeBlockView key={index} block={blk} />;
        })}
      </div>

      {images
        .filter((_, idx) => !usedImageIndices.has(idx))
        .map((img, idx) => (
          <SafeQuestionImage key={`extra-img-${idx}`} image={img} />
        ))}

      {tables
        .filter((_, idx) => !usedTableIndices.has(idx))
        .map((tbl, idx) => (
          <QuestionTableView key={`extra-tbl-${idx}`} table={tbl} />
        ))}

      {allCodeBlocks
        .filter((_, idx) => !usedCodeIndices.has(idx))
        .map((blk, idx) => (
          <CodeBlockView key={`extra-code-${idx}`} block={blk} />
        ))}
    </div>
  );
}
