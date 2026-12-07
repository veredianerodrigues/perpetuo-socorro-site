// Lista de banners com envio em lote: escolhe ou arrasta várias imagens, converte cada
// uma para WebP no navegador, sobe para o Sanity e cria um banner por imagem, no fim da lista.
// Abaixo, a lista padrão do Sanity, onde a ordem é trocada arrastando os itens.

import { UploadIcon } from '@sanity/icons/Upload'
import { Button, Card, Flex, Stack, Text } from '@sanity/ui'
import { useCallback, useRef, useState, type DragEvent } from 'react'
import { insert, setIfMissing, useClient, type ArrayOfObjectsInputProps } from 'sanity'

import { apiVersion } from '../env'
import { ACCEPTED_TYPES, convertImage, formatBytes, ImageInputError } from './convert-image'

const MAX_FILES_PER_BATCH = 20

type FileError = { name: string; message: string }

type BatchState =
  | { state: 'idle' }
  | { state: 'working'; done: number; total: number; current: string }
  | { state: 'finished'; added: number; savedBytes: number; errors: FileError[] }

function newKey() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 12)
}

export function BatchUploadArrayInput(props: ArrayOfObjectsInputProps) {
  const { onChange, readOnly, renderDefault } = props
  const client = useClient({ apiVersion })
  const inputRef = useRef<HTMLInputElement>(null)
  const [batch, setBatch] = useState<BatchState>({ state: 'idle' })
  const [dragging, setDragging] = useState(false)

  const uploadFiles = useCallback(
    async (fileList: FileList | File[] | null | undefined) => {
      const files = Array.from(fileList ?? [])
      if (files.length === 0) return

      const errors: FileError[] = []
      const selected = files.slice(0, MAX_FILES_PER_BATCH)
      for (const skipped of files.slice(MAX_FILES_PER_BATCH)) {
        errors.push({
          name: skipped.name,
          message: `Limite de ${MAX_FILES_PER_BATCH} imagens por envio. Envie este arquivo de novo.`,
        })
      }

      let added = 0
      let savedBytes = 0

      // Uma imagem por vez: mantém o navegador leve e o progresso fácil de acompanhar.
      for (const [index, file] of selected.entries()) {
        setBatch({ state: 'working', done: index, total: selected.length, current: file.name })
        try {
          const converted = await convertImage(file)
          const asset = await client.assets.upload('image', converted.file, {
            filename: converted.file.name,
            description: `Convertida no Studio: ${formatBytes(converted.originalBytes)} para ${formatBytes(converted.file.size)}, ${converted.width}×${converted.height} px. Original: ${file.name}.`,
          })
          const item = {
            _type: 'slide',
            _key: newKey(),
            active: true,
            image: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } },
          }
          // Cada banner entra assim que sobe: se a aba fechar no meio, nada se perde.
          onChange([setIfMissing([]), insert([item], 'after', [-1])])
          added += 1
          savedBytes += Math.max(0, converted.originalBytes - converted.file.size)
        } catch (error) {
          errors.push({
            name: file.name,
            message:
              error instanceof ImageInputError
                ? error.message
                : 'Não foi possível converter ou enviar esta imagem.',
          })
        }
      }

      setBatch({ state: 'finished', added, savedBytes, errors })
    },
    [client, onChange],
  )

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      setDragging(false)
      void uploadFiles(event.dataTransfer.files)
    },
    [uploadFiles],
  )

  const working = batch.state === 'working'

  return (
    <Stack gap={3}>
      {!readOnly && (
        <Card
          padding={4}
          radius={2}
          border
          tone={dragging ? 'primary' : 'transparent'}
          style={{ borderStyle: 'dashed' }}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <Flex align="center" justify="space-between" gap={3} wrap="wrap">
            <Text size={1} muted>
              {working
                ? `Enviando ${batch.done + 1} de ${batch.total}: ${batch.current}`
                : 'Arraste várias imagens para cá ou use o botão. PNG ou JPG de até 15 MB cada.'}
            </Text>
            <Button
              icon={UploadIcon}
              text="Enviar várias imagens"
              tone="primary"
              mode="ghost"
              loading={working}
              disabled={working}
              onClick={() => inputRef.current?.click()}
            />
          </Flex>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            multiple
            hidden
            onChange={(event) => {
              void uploadFiles(event.target.files)
              event.target.value = ''
            }}
          />
        </Card>
      )}

      {batch.state === 'finished' && (
        <Card
          padding={3}
          radius={2}
          border
          tone={batch.errors.length > 0 ? 'caution' : 'positive'}
        >
          <Stack gap={3}>
            {batch.added > 0 && (
              <Text size={1}>
                {batch.added} banner(s) adicionado(s) no fim da lista, {formatBytes(batch.savedBytes)}{' '}
                economizados na conversão. Arraste para ajustar a ordem e clique em Publicar.
              </Text>
            )}
            {batch.errors.map((error) => (
              <Text key={error.name} size={1}>
                {error.name}: {error.message}
              </Text>
            ))}
          </Stack>
        </Card>
      )}

      {renderDefault(props)}
    </Stack>
  )
}
