import { Icon } from '../../src/client/icons.js';
import type { IconName } from '../../src/client/icons.js';
import { Text } from './structure.js';

export function InterfaceLegend({ items }: { items: readonly IconName[] }) {
  return (
    <dl className="sl-icon-legend">
      {items.map((icon) => (
        <div key={icon}>
          <dt>
            <Icon name={icon} />
            <Text k={icon + '.name'} />
          </dt>
          <dd>
            <Text k={icon + '.description'} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
