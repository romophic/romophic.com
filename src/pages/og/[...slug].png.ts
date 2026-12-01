import { SITE } from '@/consts'
import { Resvg } from '@resvg/resvg-js'
import { getOgImageSlug } from '@/lib/data-utils'
import { getCollection, type CollectionEntry } from 'astro:content'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import satori from 'satori'

export async function getStaticPaths() {
  const posts = await getCollection('blog', ({ data }) => !data.draft)

  return [
    ...posts.map((post) => ({
      params: { slug: getOgImageSlug(post.id) },
      props: { post },
    })),
    { params: { slug: 'default' }, props: {} },
  ]
}

// Noto Sans JP Bold covers both Japanese and Latin glyphs, so this single
// bundled font is enough and the build never needs network access.
const FONT_PATH = path.join(
  process.cwd(),
  'public',
  'fonts',
  'NotoSansJP-Bold.otf',
)

let fontData: ArrayBuffer | null = null

async function getFont(): Promise<ArrayBuffer> {
  if (!fontData) {
    const file = await readFile(FONT_PATH)
    fontData = new Uint8Array(file).buffer as ArrayBuffer
  }
  return fontData
}

export const GET = async ({
  props,
}: {
  props: { post?: CollectionEntry<'blog'> }
}) => {
  const { post } = props
  const host = SITE.href.replace(/^https?:\/\//, '')
  const isPost = Boolean(post)
  const title = post?.data.title ?? SITE.title
  const footerLeft = post
    ? post.data.date.toLocaleDateString('en-US', {
        timeZone: 'Asia/Tokyo',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : host

  const font = await getFont()

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
          // satori >= 0.4x (Taffy) defaults to content-box, which would add
          // the padding outside the 1200x630 canvas and clip the layout.
          boxSizing: 'border-box',
          backgroundColor: '#F2F5F7',
          color: '#111518',
        },
        children: [
          // Top architectural Color System bar (Water / Slate / Moss)
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                width: '100%',
                height: '10px',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      flex: '52',
                      backgroundColor: '#2C4A5E',
                    },
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      flex: '28',
                      backgroundColor: '#7C92A6',
                    },
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      flex: '20',
                      backgroundColor: '#3A5543',
                    },
                  },
                },
              ],
            },
          },
          // Main padded content area
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                flex: '1',
                width: '100%',
                boxSizing: 'border-box',
                padding: '72px 84px 64px 84px',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      flex: '1',
                      width: '100%',
                    },
                    children: [
                      ...(isPost
                        ? [
                            {
                              type: 'div',
                              props: {
                                style: {
                                  display: 'flex',
                                  fontSize: '24px',
                                  color: '#2C4A5E',
                                  marginBottom: '22px',
                                  letterSpacing: '-0.5px',
                                  fontFamily: 'Noto Sans JP',
                                },
                                children: SITE.title,
                              },
                            },
                          ]
                        : []),
                      {
                        type: 'div',
                        props: {
                          style: {
                            display: 'flex',
                            fontSize: isPost ? '58px' : '78px',
                            fontWeight: 'bold',
                            lineHeight: 1.22,
                            letterSpacing: '-1.5px',
                            color: '#111518',
                            width: '100%',
                            fontFamily: 'Noto Sans JP',
                          },
                          children: title,
                        },
                      },
                    ],
                  },
                },
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      borderTop: '1px solid rgba(17, 21, 24, 0.14)',
                      paddingTop: '24px',
                      fontSize: '22px',
                      color: '#4E5B66',
                      fontFamily: 'Noto Sans JP',
                    },
                    children: [
                      {
                        type: 'div',
                        props: {
                          style: { display: 'flex' },
                          children: footerLeft,
                        },
                      },
                      {
                        type: 'div',
                        props: {
                          style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                          },
                          children: isPost
                            ? host
                            : [
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      width: '14px',
                                      height: '14px',
                                      borderRadius: '2px',
                                      backgroundColor: '#2C4A5E',
                                    },
                                  },
                                },
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      width: '14px',
                                      height: '14px',
                                      borderRadius: '2px',
                                      backgroundColor: '#7C92A6',
                                    },
                                  },
                                },
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      width: '14px',
                                      height: '14px',
                                      borderRadius: '2px',
                                      backgroundColor: '#3A5543',
                                    },
                                  },
                                },
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      width: '14px',
                                      height: '14px',
                                      borderRadius: '2px',
                                      backgroundColor: '#111518',
                                    },
                                  },
                                },
                              ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    } as unknown as Parameters<typeof satori>[0],
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Noto Sans JP',
          data: font,
          weight: 700,
          style: 'normal',
        },
      ],
    },
  )

  const pngData = new Resvg(svg).render().asPng()

  return new Response(new Uint8Array(pngData), {
    headers: {
      'Content-Type': 'image/png',
    },
  })
}
