# Integración

[Inicio](../README.md)

Instala el paquete con `npm install torogoz`. Los ejemplos usan importaciones individuales para que el bundler incluya solo lo necesario.

## React

```tsx
import { validateDui } from 'torogoz/dui';

export function DuiStatus({ value }: { value: string }) {
  return <span>{validateDui(value) ? 'Formato y dígito correctos' : 'Revisa el DUI'}</span>;
}
```

## Angular

```ts
import { Injectable } from '@angular/core';
import { validateDui } from 'torogoz/dui';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  validateDui(value: string): boolean {
    return validateDui(value);
  }
}
```

## Vue

```vue
<script setup lang="ts">
import { ref, computed } from 'vue';
import { validateDui } from 'torogoz/dui';

const dui = ref('');
const valid = computed(() => validateDui(dui.value));
</script>

<template>
  <input v-model="dui" placeholder="00000000-0">
  <span v-if="dui">{{ valid ? 'Formato y dígito correctos' : 'Revisa el DUI' }}</span>
</template>
```

## JavaScript y CommonJS

```js
import { validateDui } from 'torogoz/dui';
validateDui('00016297-5'); // true
```

```js
const { validateDui } = require('torogoz/dui');
validateDui('00016297-5'); // true
```

## Navegador sin bundler

```html
<script src="https://unpkg.com/torogoz@2/dist/torogoz.umd.js"></script>
<script>
  console.log(TorogozLib.Torogoz.getDepartments());
</script>
```

El bundle UMD incluye la API principal. Los catálogos DTE se importan desde `torogoz/dte` con un bundler. Para despliegues reproducibles, fija en la URL una versión exacta publicada en npm.

## Clase estática

```js
import { Torogoz, TypeDocuments } from 'torogoz';

Torogoz.validateDocument({ typeDocument: TypeDocuments.DUI, document: '00016297-5' });
```

La clase conserva la API existente. Para reducir el bundle de una función concreta, usa su importación individual.
