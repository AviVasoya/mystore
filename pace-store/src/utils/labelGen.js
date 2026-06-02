export const generateLabel = (order, store) => {
  return {
    labelId: `LBL-${order.id?.slice(0,8).toUpperCase()}`,
    orderId: order.id,
    generatedAt: new Date().toISOString(),
    storeName: store.storeName,
    from: { name: store.storeName, address: store.address || 'Warehouse, India' },
    to: { name: order.customerName, address: order.address, city: order.city, state: order.state, pincode: order.pincode, phone: order.phone },
    items: order.items,
    weight: order.items?.reduce((s, i) => s + (i.product?.weight || 0.5) * i.qty, 0).toFixed(2) + ' kg',
    partner: order.deliveryPartner || store.activeDelivery,
    awb: order.awb || generateAWB(order.deliveryPartner || store.activeDelivery),
    format: store.labelFormat || 'A4',
    instructions: 'HANDLE WITH CARE - CONFIDENTIAL',
  };
};

export const generateAWB = (partner) => {
  const prefix = { delhivery: 'DEL', shiprocket: 'SRT', xpressbees: 'XPB' }[partner] || 'AWB';
  return `${prefix}${Date.now().toString().slice(-10)}`;
};

export const printLabel = (label) => {
  const win = window.open('', '_blank', 'width=800,height=600');
  win.document.write(`
    <html><head><title>Shipping Label - ${label.labelId}</title>
    <style>
      body { font-family: monospace; padding: 20px; max-width: 400px; margin: 0 auto; }
      .box { border: 2px solid #000; padding: 16px; margin: 8px 0; }
      .big { font-size: 24px; font-weight: bold; }
      .label-row { display: flex; justify-content: space-between; margin: 4px 0; font-size: 12px; }
      h2 { text-align: center; border-bottom: 2px solid #000; padding-bottom: 8px; }
      .barcode { text-align: center; font-size: 32px; letter-spacing: 4px; margin: 12px 0; }
    </style></head>
    <body>
      <h2>${label.storeName}</h2>
      <div class="box">
        <div class="label-row"><span>Label ID:</span><span>${label.labelId}</span></div>
        <div class="label-row"><span>AWB:</span><span class="big">${label.awb}</span></div>
        <div class="label-row"><span>Partner:</span><span>${label.partner?.toUpperCase()}</span></div>
        <div class="label-row"><span>Generated:</span><span>${new Date(label.generatedAt).toLocaleString()}</span></div>
      </div>
      <div class="box">
        <strong>FROM:</strong><br>${label.from.name}<br>${label.from.address}
      </div>
      <div class="box">
        <strong>TO:</strong><br>${label.to.name}<br>${label.to.address}<br>${label.to.city}, ${label.to.state} - ${label.to.pincode}<br>Ph: ${label.to.phone}
      </div>
      <div class="box">
        <strong>Items:</strong><br>
        ${label.items?.map(i => `${i.product?.name || i.name} x${i.qty}`).join('<br>') || 'N/A'}
        <div class="label-row"><span>Weight:</span><span>${label.weight}</span></div>
      </div>
      <div class="barcode">|||||||||||||||</div>
      <p style="text-align:center;font-size:11px">${label.instructions}</p>
      <script>window.print();<\/script>
    </body></html>
  `);
  win.document.close();
};
