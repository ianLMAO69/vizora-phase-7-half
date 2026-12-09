import React from 'react';
import { ShoppingBag, Truck, CheckCircle2, Clock } from 'lucide-react';
import { Card, Badge } from '../../components/ui';
import type { OrderStatus } from '../../types';
import { useSeller } from './useSeller';

const ORDER_BADGE_MAP: Record<
  OrderStatus,
  { variant: 'default' | 'accent' | 'success' | 'warning' | 'danger'; label: string }
> = {
  pending: { variant: 'warning', label: 'Pending' },
  processing: { variant: 'accent', label: 'Processing' },
  shipped: { variant: 'default', label: 'Shipped' },
  delivered: { variant: 'success', label: 'Delivered' },
  cancelled: { variant: 'danger', label: 'Cancelled' },
};

export const SellerOrdersPage: React.FC = () => {
  const { orders } = useSeller();

  return (
    <div>
      <header className="vizora-seller-page-header">
        <div>
          <div className="flex items-center gap-2" style={{ marginBottom: '6px' }}>
            <Badge variant="warning" size="sm">
              Mock Fulfillment Data
            </Badge>
          </div>
          <h1 className="vizora-seller-page-title">Seller Orders (Demo)</h1>
          <p className="vizora-seller-page-subtitle">
            Sample order records for UI layout verification. Real checkout &amp; order persistence
            are planned for Phase 9.
          </p>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {orders.map((order) => {
          const badgeMeta = ORDER_BADGE_MAP[order.status];
          return (
            <Card key={order.id} variant="default" padding="md">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  paddingBottom: '12px',
                  borderBottom: '1px solid var(--color-border-subtle)',
                  marginBottom: '12px',
                }}
              >
                <div className="flex items-center gap-3">
                  <ShoppingBag size={18} className="text-accent" />
                  <div>
                    <strong style={{ fontSize: 'var(--font-size-sm)' }}>
                      {order.orderNumber}
                    </strong>
                    <p className="text-xs text-muted" style={{ margin: 0 }}>
                      {order.shippingAddress.fullName} &bull; {order.shippingAddress.city},{' '}
                      {order.shippingAddress.state}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Badge
                    variant={badgeMeta.variant}
                    size="sm"
                    icon={
                      order.status === 'delivered' ? (
                        <CheckCircle2 size={11} />
                      ) : order.status === 'shipped' ? (
                        <Truck size={11} />
                      ) : (
                        <Clock size={11} />
                      )
                    }
                  >
                    {badgeMeta.label}
                  </Badge>
                  <strong style={{ fontSize: 'var(--font-size-base)' }}>
                    ${order.total.toLocaleString()} {order.currency}
                  </strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: 'var(--radius-sm)',
                        objectFit: 'cover',
                        border: '1px solid var(--color-border-subtle)',
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                        {item.title}
                      </div>
                      <div className="text-xs text-muted">
                        Qty {item.quantity} &times; ${item.price.toLocaleString()}
                      </div>
                    </div>
                    {item.has3D && (
                      <Badge variant="3d" size="sm">
                        3D Listing
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default SellerOrdersPage;
