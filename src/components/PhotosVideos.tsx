'use client'

import { Accordion, AccordionItem } from "@heroui/react"
import type { JSX } from 'react'

import Image from 'next/image'
import { useRouter } from 'next/navigation'

import { EventsDataPicture } from '@/src/types/models'

export default function PhotosVideos({
  eventsData,
}: {
  eventsData: {
    id: number
    year: number
    title: string
    img: string
    nbrPicture: number
    link: string
  }[]
}) {
  const router = useRouter()
  const years = Array.from(new Set(eventsData.map((event) => event.year))).sort(
    (a, b) => b - a,
  )

  function renderAccordionItems(): JSX.Element[] {
    return years.map((year) => (
      <AccordionItem
        key={year.toString()}
        title={year.toString()}
        className="flex flex-col items-center"
      >
        <div>
          {eventsData
            .filter((event: EventsDataPicture) => event.year === year)
            .map((event: EventsDataPicture) => (
              <div key={event.id}>
                <h2>{event.title}</h2>
                <div
                  className="hover:cursor-pointer"
                  onClick={() => {
                    const query = new URLSearchParams({
                      year: event.year.toString(),
                      title: event.title,
                    }).toString()
                    router.push(`/photosVideos/${event.id}?${query}`)
                  }}
                >
                  <Image
                    src={event.img}
                    alt={event.title}
                    height={256}
                    width={256}
                  />
                </div>
                <p>{event.nbrPicture} photos</p>
              </div>
            ))}
        </div>
      </AccordionItem>
    ))
  }

  return (
    <div>
      {/* bandeau supp */}
      <div className="flex flex-col justify-center w-full bg-[url('/images/bandeauEvent.png')] relative">
        <div className="absolute inset-0 bg-black opacity-50"></div>
        <h1 className="text-center text-text-dark mt-10 z-10">
          Plongez dans l'Action : Galerie Photos et Vidéos
        </h1>
        <p className="text-center text-text-dark my-10 w-1/2 z-10">
          Bienvenue dans notre galerie dédiée aux moments forts de notre
          communauté automobile. Ici, les images prennent vie et les vidéos
          captent l'énergie palpitante de chaque événement du Club 306.
          Découvrez l'essence même de nos rassemblements, explorez les détails
          qui rendent chaque rencontre unique, et ressentez la passion qui anime
          notre communauté.
        </p>
      </div>
      {/* galerie */}
      <div className="columns-3 py-3 flex">
        <Accordion
          defaultExpandedKeys={years.slice(0, 1).map(String)}
          className="text-center"
        >
          {eventsData.length > 0 ? (
            renderAccordionItems()
          ) : (
            <AccordionItem
              key="no-data"
              title="Aucune photos pour le moment !"
              className="flex flex-col items-center"
            >
              <h3>Aucune photos pour le moment !</h3>
            </AccordionItem>
          )}
        </Accordion>
      </div>
    </div>
  )
}
