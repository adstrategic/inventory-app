'use client'

import { useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CalendarDays,
  Camera,
  ChevronDown,
  ChevronRight,
  Clock3,
  Copy,
  DollarSign,
  Download,
  FileDown,
  GripVertical,
  LayoutTemplate,
  ImagePlus,
  Mail,
  Phone,
  Maximize2,
  Minus,
  Plus,
  Send,
  Settings2,
  Sparkles,
  Trash2,
  UserRoundPlus,
  X,
} from 'lucide-react'

type PriceConfig = { mode: 'fixed' | 'range'; fixed: string; min: string; max: string }
type Product = { id: number; name: string; sku: string; category: string; color: string; price: string }
type Recipient = { id: number; email: string; label: string }

const catalog: Product[] = [
  { id: 1, name: 'Kit Aurora', sku: 'KA-104', category: 'Línea hogar', color: '#e9d5c1', price: '129.00' },
  { id: 2, name: 'Set Esencial', sku: 'SE-208', category: 'Línea hogar', color: '#d9e4d0', price: '89.00' },
  { id: 3, name: 'Colección Nómada', sku: 'CN-311', category: 'Edición especial', color: '#cbd8e8', price: '249.00' },
  { id: 4, name: 'Pack Origen', sku: 'PO-092', category: 'Línea premium', color: '#ead9ed', price: '179.00' },
  { id: 5, name: 'Serie Horizonte', sku: 'SH-410', category: 'Línea premium', color: '#f0dfb9', price: '319.00' },
]

const initialRecipients: Recipient[] = [
  { id: 1, email: 'compras@casanorte.com', label: 'Casa Norte' },
  { id: 2, email: 'ana.martinez@distribuciones.co', label: 'Ana Martínez' },
  { id: 3, email: 'ventas@grupo-origen.com', label: 'Grupo Origen' },
]

function ProductThumb({ product }: { product: Product }) {
  return <div className="product-thumb" style={{ backgroundColor: product.color }}><span>{product.name.slice(0, 1)}</span></div>
}

const logoUrl = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo%20CIMA%20Verde-cnBF7A9ddMUPjpHoJgCr6DhSvPYrkp.png'

function Sidebar({ page, onChange }: { page: 'catalog' | 'quality'; onChange: (page: 'catalog' | 'quality') => void }) {
  return <aside className="app-sidebar"><div className="sidebar-brand"><img src={logoUrl} alt="CIMA Produce Inc." /><span>Workspace</span></div><nav><button className={page === 'catalog' ? 'active' : ''} onClick={() => onChange('catalog')}><LayoutTemplate size={17} /> Catálogo <span>01</span></button><button className={page === 'quality' ? 'active' : ''} onClick={() => onChange('quality')}><Camera size={17} /> Product Quality <span>02</span></button></nav><div className="sidebar-bottom"><Settings2 size={16} /> Configuración</div></aside>
}

function QualityReport({ onBack }: { onBack: () => void }) {
  const [photos, setPhotos] = useState<string[]>([])
  const [notes, setNotes] = useState('Pocas piezas con scars y manchas, inicio de maduración. Producto condensado; en general llegó bastante bien de calidad.')
  const [product, setProduct] = useState('Lime Persian 175 Ct Box')
  const [lot, setLot] = useState('127308')
  const [buyerContacted, setBuyerContacted] = useState('No')
  const [returnMade, setReturnMade] = useState('No')
  const [repackAuthorized, setRepackAuthorized] = useState('No')
  const [returnNumber, setReturnNumber] = useState('0')
  const [totalBoxes, setTotalBoxes] = useState('70')
  const [reviewedBoxes, setReviewedBoxes] = useState('13')
  const [quality, setQuality] = useState('Algunas piezas con problemas')
  const [returnValue, setReturnValue] = useState('No')
  const [quantity, setQuantity] = useState('0')
  const [showReport, setShowReport] = useState(false)

  function addPhotos(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).slice(0, 5 - photos.length)
    files.forEach((file) => { const reader = new FileReader(); reader.onload = () => setPhotos((current) => [...current, String(reader.result)]); reader.readAsDataURL(file) })
  }

  return <div className="quality-page"><div className="quality-header"><div><div className="eyebrow">PRODUCT QUALITY <span>/</span> NUEVO REPORTE</div><h1>Generador de Product Quality</h1><p>Edita tu plantilla, agrega las cinco fotos y genera un reporte listo para enviar.</p></div><button className="back-button" onClick={onBack}><ArrowLeft size={15} /> Volver al catálogo</button></div><div className="quality-grid"><section className="quality-editor"><div className="quality-card-head"><div><h2>Plantilla CIMA</h2><p>El logo y la estructura se conservan en cada reporte.</p></div><img src={logoUrl} alt="Logo CIMA Produce Inc." /></div><div className="quality-fields"><label><span>Producto</span><input value={product} onChange={(event) => setProduct(event.target.value)} /></label><label><span>Fecha</span><input type="date" defaultValue="2026-08-28" /></label><label><span>LOT / PO</span><input value={lot} onChange={(event) => setLot(event.target.value)} /></label><label><span>Responsable</span><input defaultValue="Jordi" /></label></div><div className="checklist-editor"><div className="checklist-title">QUALITY CHECKLIST</div><div className="checklist-fields"><label>Se contactó al Buyer?<select value={buyerContacted} onChange={(event) => setBuyerContacted(event.target.value)}><option>Sí</option><option>No</option></select></label><label>Se realizó algún return?<select value={returnMade} onChange={(event) => setReturnMade(event.target.value)}><option>Sí</option><option>No</option></select></label><label>Se autorizó Repack?<select value={repackAuthorized} onChange={(event) => setRepackAuthorized(event.target.value)}><option>Sí</option><option>No</option></select></label><label>Return #<input value={returnNumber} onChange={(event) => setReturnNumber(event.target.value)} inputMode="numeric" /></label></div></div><div className="product-details"><div className="checklist-title">PRODUCTS</div><div className="product-detail-grid"><label>Producto<input value={product} onChange={(event) => setProduct(event.target.value)} /></label><label>Total Bxs<input value={totalBoxes} onChange={(event) => setTotalBoxes(event.target.value)} inputMode="numeric" /></label><label>Calidad<input value={quality} onChange={(event) => setQuality(event.target.value)} /></label><label>Revisadas<input value={reviewedBoxes} onChange={(event) => setReviewedBoxes(event.target.value)} inputMode="numeric" /></label><label>Return<input value={returnValue} onChange={(event) => setReturnValue(event.target.value)} /></label><label>QNT<input value={quantity} onChange={(event) => setQuantity(event.target.value)} inputMode="numeric" /></label></div></div><label className="quality-notes"><span>Notas del inspector</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} /></label><div className="photo-heading"><div><h3>Fotos de inspección</h3><p>Sube hasta 5 fotos de una sola vez. {photos.length}/5 cargadas.</p></div><label className="photo-upload"><ImagePlus size={16} /> Agregar fotos<input type="file" accept="image/*" multiple onChange={addPhotos} /></label></div><div className="photo-grid">{photos.map((photo, index) => <div className="photo-slot filled" key={photo}><img src={photo} alt={`Foto de inspección ${index + 1}`} /><button type="button" onClick={() => setPhotos(photos.filter((_, photoIndex) => photoIndex !== index))} aria-label={`Quitar foto ${index + 1}`}><Trash2 size={13} /></button></div>)}{Array.from({ length: 5 - photos.length }).map((_, index) => <div className="photo-slot" key={`empty-${index}`}><Camera size={21} /><span>Foto {photos.length + index + 1}</span></div>)}</div><div className="quality-actions"><button className="secondary-button"><Download size={15} /> Descargar plantilla</button><button className="primary-button" onClick={() => setShowReport(true)}><FileDown size={15} /> Generar Product Quality</button></div></section><aside className="quality-preview"><div className="preview-label">VISTA PREVIA DEL DOCUMENTO</div><div className="report-sheet"><div className="report-banner"><img src={logoUrl} alt="CIMA" /><strong>QUALITY REPORT</strong></div><div className="report-meta"><span>Fecha<br /><b>28/08/2026</b></span><span>Llegada<br /><b>4:15 p.m.</b></span><span>LOT/PO<br /><b>{lot}</b></span><span>Responsable<br /><b>Jordi</b></span></div><h4>INSPECTION</h4><div className="report-copy"><b>{product}</b><p>{notes || 'Agrega notas para verlas en el reporte.'}</p></div><div className="report-photos">{photos.slice(0, 5).map((photo) => <img src={photo} alt="Vista previa de inspección" key={photo} />)}</div><div className="report-table"><b>QUALITY CHECKLIST</b><span>¿Se contactó al Buyer? &nbsp; {buyerContacted.toUpperCase()}</span><span>¿Se realizó algún return? &nbsp; {returnMade.toUpperCase()}</span><span>¿Se autorizó Repack? &nbsp; {repackAuthorized.toUpperCase()}</span><span>Return #: {returnNumber || '0'}</span></div><div className="report-product"><b>PRODUCTS</b><span>Producto: {product}</span><span>Total Bxs: {totalBoxes} · Revisadas: {reviewedBoxes}</span><span>Calidad: {quality}</span><span>Return: {returnValue} · QNT: {quantity}</span></div><div className="report-footer">CIMA Produce Inc. · Reporte de calidad</div></div><div className="delivery-actions"><button><Mail size={15} /> Enviar por correo</button><button><Phone size={15} /> Enviar por teléfono</button></div></aside></div>{showReport && <div className="toast-report"><FileDown size={16} /> Product Quality generado para {product}<button onClick={() => setShowReport(false)}><X size={14} /></button></div>}</div>
}

export default function Page() {
  const [page, setPage] = useState<'catalog' | 'quality'>('catalog')
  const [items, setItems] = useState<Product[]>(catalog.slice(0, 3))
  const [productPrices, setProductPrices] = useState<Record<number, PriceConfig>>(() => Object.fromEntries(catalog.map((product) => [product.id, { mode: 'fixed', fixed: product.price, min: '', max: '' }])))
  const [recipients, setRecipients] = useState(initialRecipients)
  const [recipientsOpen, setRecipientsOpen] = useState(true)
  const [preview, setPreview] = useState<'intro' | 'prices' | null>(null)
  const [fullRecipients, setFullRecipients] = useState(false)
  const [draggedId, setDraggedId] = useState<number | null>(null)
  const [newEmail, setNewEmail] = useState('')
  const [newLabel, setNewLabel] = useState('')

  function updateProductPrice(id: number, key: keyof PriceConfig, value: string) {
    const cleanValue = key === 'mode' ? value : value.replace(/[^0-9.]/g, '')
    setProductPrices((current) => ({ ...current, [id]: { ...current[id], [key]: cleanValue } }))
  }

  function priceLabel(id: number) {
    const price = productPrices[id]
    if (!price) return 'Sin definir'
    if (price.mode === 'range') {
      if (price.min && price.max) return `$${price.min} – $${price.max}`
      if (price.min) return `Desde $${price.min}`
      if (price.max) return `Hasta $${price.max}`
    }
    return price.fixed ? `$${price.fixed}` : 'Sin definir'
  }

  function addProduct(id: string) {
    const product = catalog.find((item) => item.id === Number(id))
    if (product && !items.some((item) => item.id === product.id)) setItems([...items, product])
  }

  function removeProduct(id: number) {
    setItems((current) => current.filter((item) => item.id !== id))
  }

  function moveItem(id: number, direction: -1 | 1) {
    const index = items.findIndex((item) => item.id === id)
    const next = index + direction
    if (next < 0 || next >= items.length) return
    const copy = [...items]
    ;[copy[index], copy[next]] = [copy[next], copy[index]]
    setItems(copy)
  }

  function dropItem(targetId: number) {
    if (draggedId === null || draggedId === targetId) return
    const next = [...items]
    const from = next.findIndex((item) => item.id === draggedId)
    const to = next.findIndex((item) => item.id === targetId)
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    setItems(next)
    setDraggedId(null)
  }

  function addRecipient() {
    if (!newEmail.trim()) return
    setRecipients([...recipients, { id: Date.now(), email: newEmail.trim(), label: newLabel.trim() || 'Sin etiqueta' }])
    setNewEmail('')
    setNewLabel('')
  }

  const recipientsPanel = (
    <section className={fullRecipients ? 'recipients-panel recipients-full' : 'recipients-panel'}>
      <div className="section-heading recipients-heading">
        <button className="section-toggle" onClick={() => setRecipientsOpen(!recipientsOpen)} aria-expanded={recipientsOpen}>
          <span className="section-icon mail-icon"><Mail size={16} /></span>
          <span><strong>Correos</strong><small>{recipients.length} destinatarios</small></span>
          <ChevronDown className={recipientsOpen ? '' : 'rotate'} size={18} />
        </button>
        <button className="icon-button" onClick={() => setFullRecipients(!fullRecipients)} aria-label={fullRecipients ? 'Cerrar vista ampliada' : 'Ampliar correos'}>{fullRecipients ? <X size={17} /> : <Maximize2 size={17} />}</button>
      </div>
      {recipientsOpen && <div className="recipients-body">
        <div className="recipient-list">
          {recipients.map((recipient) => <div className="recipient-row" key={recipient.id}>
            <div className="avatar">{recipient.label.slice(0, 1).toUpperCase()}</div>
            <div className="recipient-copy"><span>{recipient.email}</span><small>{recipient.label}</small></div>
            <button className="delete-button" onClick={() => setRecipients(recipients.filter((item) => item.id !== recipient.id))} aria-label={`Eliminar ${recipient.email}`}><Trash2 size={15} /></button>
          </div>)}
        </div>
        <div className="add-recipient">
          <div className="input-row"><Mail size={16} /><input value={newEmail} onChange={(event) => setNewEmail(event.target.value)} placeholder="correo@empresa.com" aria-label="Nuevo correo" /></div>
          <div className="input-row"><UserRoundPlus size={16} /><input value={newLabel} onChange={(event) => setNewLabel(event.target.value)} placeholder="Etiqueta (opcional)" aria-label="Etiqueta del correo" /></div>
          <button className="add-button" onClick={addRecipient}><Plus size={16} /> Agregar</button>
        </div>
      </div>}
    </section>
  )

  if (page === 'quality') return <main className="app-shell with-sidebar"><Sidebar page={page} onChange={setPage} /><div className="app-content"><QualityReport onBack={() => setPage('catalog')} /></div></main>

  return (
    <main className="app-shell with-sidebar">
      <Sidebar page={page} onChange={setPage} />
      <div className="app-content">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Sparkles size={16} /></div><span>norte<span className="brand-dot">.</span></span></div>
        <div className="topbar-right"><div className="date-display"><CalendarDays size={15} /><span>17 septiembre 2026</span><span className="date-divider" /><Clock3 size={15} /><span>10:42 a. m.</span></div><button className="settings-button" aria-label="Configuración"><Settings2 size={18} /></button><div className="user-avatar">JD</div></div>
      </header>

      <div className="page-wrap">
        <div className="page-intro"><div><div className="eyebrow">COMUNICACIONES <span>/</span> NUEVO ENVÍO</div><h1>Actualización de catálogo</h1><p>Prepara los productos y precios que quieres compartir con tus clientes.</p></div><div className="status-pill"><span /> Borrador guardado</div></div>

        <div className="workspace-grid">
          <section className="composer-card">
            <div className="card-header"><div><h2>Contenido del envío</h2><p>Selecciona y ordena los productos de este catálogo.</p></div><button className="template-button"><LayoutTemplate size={16} /> Usar plantilla</button></div>
            <div className="composer-content">
              <div className="field-label"><span>Catálogo de productos</span><span className="field-hint">{items.length} de {catalog.length} seleccionados</span></div>
              <div className="select-wrap"><select defaultValue="" onChange={(event) => { addProduct(event.target.value); event.target.value = '' }} aria-label="Agregar producto del catálogo"><option value="" disabled>Agregar producto del catálogo...</option>{catalog.map((product) => <option value={product.id} key={product.id} disabled={items.some((item) => item.id === product.id)}>{product.name} · {product.sku}</option>)}</select><ChevronDown size={17} /></div>
              <div className="product-list">{items.map((product, index) => <div className={`product-row ${draggedId === product.id ? 'dragging' : ''}`} key={product.id} draggable onDragStart={() => setDraggedId(product.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => dropItem(product.id)}>
                <GripVertical className="grip" size={18} /><ProductThumb product={product} /><div className="product-info"><strong>{product.name}</strong><span>{product.sku} <i /> {product.category}</span></div><div className="product-price"><div className="price-mode"><span>Tipo de precio</span><div className="mode-switch" role="group" aria-label={`Tipo de precio de ${product.name}`}><button type="button" className={productPrices[product.id]?.mode === 'fixed' ? 'active' : ''} onClick={() => updateProductPrice(product.id, 'mode', 'fixed')}>Fijo</button><button type="button" className={productPrices[product.id]?.mode === 'range' ? 'active' : ''} onClick={() => updateProductPrice(product.id, 'mode', 'range')}>Rango</button></div></div>{productPrices[product.id]?.mode === 'range' ? <><label><span>Mínimo</span><div className="price-input"><DollarSign size={14} /><input value={productPrices[product.id]?.min ?? ''} onChange={(event) => updateProductPrice(product.id, 'min', event.target.value)} aria-label={`Precio mínimo de ${product.name}`} inputMode="decimal" placeholder="0.00" /></div></label><label><span>Máximo</span><div className="price-input"><DollarSign size={14} /><input value={productPrices[product.id]?.max ?? ''} onChange={(event) => updateProductPrice(product.id, 'max', event.target.value)} aria-label={`Precio máximo de ${product.name}`} inputMode="decimal" placeholder="0.00" /></div></label></> : <label><span>Precio</span><div className="price-input"><DollarSign size={14} /><input value={productPrices[product.id]?.fixed ?? ''} onChange={(event) => updateProductPrice(product.id, 'fixed', event.target.value)} aria-label={`Precio de ${product.name}`} inputMode="decimal" /></div></label>}</div><div className="order-actions"><button onClick={() => moveItem(product.id, -1)} disabled={index === 0} aria-label="Mover arriba"><ArrowUp size={14} /></button><button onClick={() => moveItem(product.id, 1)} disabled={index === items.length - 1} aria-label="Mover abajo"><ArrowDown size={14} /></button><button className="remove-product" onClick={() => removeProduct(product.id)} aria-label={`Quitar ${product.name}`}><Trash2 size={14} /></button></div></div>)}</div>
              <p className="drag-hint"><GripVertical size={14} /> Arrastra para cambiar el orden de los productos</p>

              <div className="divider" />
              <div className="field-label price-heading"><span>Precio por producto</span><span className="field-hint">Editable</span></div>
              <div className="price-note"><span className="note-icon"><Sparkles size={13} /></span><span>Define si cada producto tiene un precio fijo o un rango de precios. La vista previa mostrará la opción elegida.</span></div>
            </div>
            <div className="card-footer"><span><Copy size={14} /> Última edición hace 2 min</span><div><button className="secondary-button">Cancelar</button><button className="primary-button"><Send size={15} /> Preparar envío</button></div></div>
          </section>

          <aside className="side-column">
            <section className="preview-card"><div className="side-card-heading"><div><span className="side-eyebrow">VISTA PREVIA</span><h2>Documento a enviar</h2></div><span className="preview-count">2 opciones</span></div><p className="preview-description">Revisa cómo verán tus clientes la información antes de enviarla.</p><div className="preview-options"><button onClick={() => setPreview('intro')}><span className="preview-icon intro"><LayoutTemplate size={17} /></span><span><strong>Ver la presentación</strong><small>Presentación de empresa</small></span><ChevronRight size={17} /></button><button onClick={() => setPreview('prices')}><span className="preview-icon prices"><DollarSign size={17} /></span><span><strong>Ver actualización de precios</strong><small>Catálogo y precios actualizados</small></span><ChevronRight size={17} /></button></div><button className="open-preview" onClick={() => setPreview('intro')}>Abrir vista previa completa <ArrowDown size={15} /></button></section>
            {recipientsPanel}
          </aside>
        </div>
        <footer className="page-footer"><span>Los cambios se guardan automáticamente</span><span>Ayuda <span className="footer-dot">·</span> Privacidad</span></footer>
      </div>

      {preview && <div className="modal-backdrop" onClick={() => setPreview(null)}><div className="preview-modal" onClick={(event) => event.stopPropagation()}><div className="modal-top"><div className="modal-brand"><div className="brand-mark"><Sparkles size={14} /></div><span>norte<span className="brand-dot">.</span></span></div><button className="icon-button" onClick={() => setPreview(null)} aria-label="Cerrar vista previa"><X size={18} /></button></div><div className="modal-tabs"><button className={preview === 'intro' ? 'active' : ''} onClick={() => setPreview('intro')}>Presentación</button><button className={preview === 'prices' ? 'active' : ''} onClick={() => setPreview('prices')}>Actualización de precios</button></div><div className="email-preview"><div className="email-overline">NORTE · COMUNICACIONES</div><h2>{preview === 'intro' ? 'Conoce lo que estamos construyendo juntos' : 'Actualización de nuestro catálogo'}</h2><p>Hola,</p><p>{preview === 'intro' ? 'Queremos presentarte nuestra empresa y la forma en que podemos ayudarte a llevar tus proyectos al siguiente nivel.' : 'Te compartimos los productos seleccionados y sus precios de referencia actualizados.'}</p>{preview === 'prices' && <div className="email-products">{items.map((item) => <div className="email-product" key={item.id}><ProductThumb product={item} /><span>{item.name}</span><strong>{priceLabel(item.id)}</strong></div>)}</div>}<button className="email-cta">{preview === 'intro' ? 'Conocer más sobre nosotros' : 'Ver catálogo completo'} <ArrowDown size={15} /></button><p className="email-signoff">Un saludo,<br /><strong>El equipo de Norte</strong></p></div></div></div>}
      </div>
    </main>
  )
}
