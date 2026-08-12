import { nodeTypeLabels, type SermonNode } from '../../domain/sermon';
import { numberingForPath } from '../../domain/tree';

type BreadcrumbProps = {
  path: SermonNode[];
  onSelect?: (nodeId: string) => void;
};

export function Breadcrumb({ path, onSelect }: BreadcrumbProps) {
  return (
    <ol className="breadcrumb" aria-label="Current sermon path">
      {path.map((node, index) => (
        <li key={node.id}>
          <button
            type="button"
            onClick={() => onSelect?.(node.id)}
            disabled={!onSelect}
            aria-current={index === path.length - 1 ? 'page' : undefined}
          >
            <span>{nodeTypeLabels[node.type]}</span>
            <strong>{node.type === 'big-idea' ? '1' : numberingForPath(path.slice(0, index + 1))}</strong>
          </button>
        </li>
      ))}
    </ol>
  );
}
