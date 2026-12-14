// Genera el SQL para devolver un curso a como estaba en un backup.
// No toca la base de datos: imprime el SQL para pegarlo en Supabase → SQL Editor.
//
// Uso: npm run restaurar -- backups/cursos-2026-10-26.json CC1103
import { readFileSync } from 'node:fs'

const [archivo, id] = process.argv.slice(2)
if (!archivo || !id) {
  console.error('Uso: npm run restaurar -- <archivo-de-backup.json> <ID_DEL_CURSO>')
  process.exit(1)
}

const cursos = JSON.parse(readFileSync(archivo, 'utf8'))
const curso = cursos.find((c) => c.id.toLowerCase() === id.toLowerCase())
if (!curso) {
  console.error(`El curso ${id} no está en ${archivo}.`)
  process.exit(1)
}

// Texto SQL entre comillas simples
const q = (s) => `'${String(s).replace(/'/g, "''")}'`
const carrera = [].concat(curso.carrera || [])

// Columnas opcionales: solo existen en backups hechos después de activarlas
const opcionales = []
if (Array.isArray(curso.etiquetas)) opcionales.push(['etiquetas', `array[${curso.etiquetas.map(q).join(', ')}]::text[]`])
if ('creditos' in curso) opcionales.push(['creditos', curso.creditos == null ? 'null' : String(Number(curso.creditos))])

const cols = opcionales.map(([c]) => `, ${c}`).join('')
const vals = opcionales.map(([, v]) => `,\n  ${v}`).join('')
const sets = opcionales.map(([c]) => `,\n      ${c} = excluded.${c}`).join('')

console.log(`-- Restaurar ${curso.id} (${curso.nombre}) desde ${archivo}
insert into cursos (id, nombre, carrera, sistema${cols})
values (
  ${q(curso.id)},
  ${q(curso.nombre)},
  array[${carrera.map(q).join(', ')}]::text[],
  ${q(JSON.stringify(curso.sistema))}::jsonb${vals}
)
on conflict (id) do update
  set nombre = excluded.nombre,
      carrera = excluded.carrera,
      sistema = excluded.sistema${sets};`)
