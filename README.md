# Analista — Gestión de Pedidos para Accentia

Aplicación web para gestionar el ciclo completo:  
**Clientes → Contratos → Pedidos → Facturas**

## Stack

- **Next.js 14** (App Router + Server Actions)
- **PostgreSQL** con **Prisma ORM**
- **Tailwind CSS**

## Instalación

### 1. Requisitos previos

- Node.js 18+
- PostgreSQL corriendo (local o remoto)

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar la base de datos

Copia el archivo de entorno:

```bash
cp .env.example .env.local
```

Edita `.env.local` con tu cadena de conexión PostgreSQL:

```
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/analista_pedidos"
```

### 4. Crear las tablas

```bash
npm run db:push
```

### 5. (Opcional) Cargar datos de prueba

```bash
npm run db:seed
```

### 6. Arrancar en desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Estructura de la aplicación

```
/clientes    → Gestión de clientes con historial completo
/contratos   → Contratos vinculados a clientes, con seguimiento de ejecución
/pedidos     → Pedidos vinculados a contratos y clientes
/facturas    → Facturación con estados (borrador → emitida → pagada)
/            → Dashboard con métricas y alertas
```

## Flujo de trabajo

1. **Crear cliente** → ficha con datos de contacto
2. **Crear contrato** vinculado al cliente → define el valor y período
3. **Crear pedidos** bajo el contrato → seguimiento de ejecución y entregas
4. **Generar facturas** desde los pedidos → control de cobros

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run db:push` | Sincronizar schema con la BD |
| `npm run db:migrate` | Crear migración (producción) |
| `npm run db:studio` | Prisma Studio (editor visual BD) |
| `npm run db:seed` | Datos de prueba |
