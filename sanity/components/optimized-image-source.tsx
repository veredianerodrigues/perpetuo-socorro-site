// Fonte de imagem "Enviar imagem": converte PNG/JPG para WebP no navegador e só então
// entrega o arquivo ao Studio, que faz o upload. Com `form.image.directUploads: false`
// (sanity.config.ts), esta é a única forma de subir uma imagem nova, então nenhum
// arquivo pesado chega ao Sanity sem passar pela conversão.

import { UploadIcon } from '@sanity/icons/Upload'
import { Box, Button, Card, Dialog, Flex, Spinner, Stack, Text } from '@sanity/ui'
import { useCallback, useId, useRef, useState, type DragEvent } from 'react'
import type { AssetSource, AssetSourceComponentProps, ImageAsset } from 'sanity'

import { ACCEPTED_TYPES, convertImage, formatBytes, ImageInputError, MAX_WIDTH } from './convert-image'

type Status =
  | { state: 'idle' }
  | { state: 'converting'; fileName: string }
  | { state: 'error'; message: string }

function OptimizedImageSourceComponent(props: AssetSourceComponentProps) {
  const { onClose, onSelect } = props
  const dialogId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>({ state: 'idle' })
  const [dragging, setDragging] = useState(false)

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return
      setStatus({ state: 'converting', fileName: file.name })
      try {
        const result = await convertImage(file)
        onSelect([
          {
            kind: 'file',
            // O tipo de AssetFromSource chama de `File` o valor do campo file do Sanity,
            // mas o Studio espera o File do navegador aqui. Daí o cast.
            value: result.file as unknown as string,
            assetDocumentProps: {
              originalFilename: file.name,
              description: `Convertida no Studio: ${formatBytes(result.originalBytes)} para ${formatBytes(result.file.size)}, ${result.width}×${result.height} px.`,
            } as ImageAsset,
          },
        ])
      } catch (error) {
        const message =
          error instanceof ImageInputError
            ? error.message
            : 'Não foi possível converter esta imagem. Tente outro arquivo PNG ou JPG.'
        setStatus({ state: 'error', message })
      }
    },
    [onSelect],
  )

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      setDragging(false)
      void handleFile(event.dataTransfer.files?.[0])
    },
    [handleFile],
  )

  const converting = status.state === 'converting'

  return (
    <Dialog id={dialogId} header="Enviar imagem" onClose={onClose}>
      <Box padding={4}>
        <Stack gap={4}>
          <Card
            padding={5}
            radius={2}
            border
            tone={dragging ? 'primary' : 'default'}
            style={{ borderStyle: 'dashed' }}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <Flex direction="column" align="center" gap={4}>
              {converting ? (
                <>
                  <Spinner muted />
                  <Text size={1} muted>
                    Otimizando {status.fileName}...
                  </Text>
                </>
              ) : (
                <>
                  <Text size={1} muted align="center">
                    Arraste a imagem para cá ou escolha um arquivo.
                  </Text>
                  <Button
                    icon={UploadIcon}
                    text="Escolher arquivo"
                    tone="primary"
                    onClick={() => inputRef.current?.click()}
                  />
                </>
              )}
            </Flex>
          </Card>

          {status.state === 'error' && (
            <Card padding={3} radius={2} tone="critical" border>
              <Text size={1}>{status.message}</Text>
            </Card>
          )}

          <Text size={1} muted>
            PNG ou JPG de até 15 MB. A imagem é reduzida para no máximo {MAX_WIDTH} px de largura e
            convertida para WebP, o que costuma diminuir o arquivo em 80% a 95%.
          </Text>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            hidden
            onChange={(event) => {
              void handleFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </Stack>
      </Box>
    </Dialog>
  )
}

export const optimizedImageSource: AssetSource = {
  name: 'optimized-upload',
  title: 'Enviar imagem',
  icon: UploadIcon,
  component: OptimizedImageSourceComponent,
}
