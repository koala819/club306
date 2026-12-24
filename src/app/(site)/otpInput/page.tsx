'use client'

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { TiArrowBack } from 'react-icons/ti'

import Link from 'next/link'

import { rst_pwd } from '@/src/lib/validate'
import { useFormik } from 'formik'

export default function ForgotPassword() {
  const [linkSent, setLinkSent] = useState(false)

  const formik = useFormik({
    initialValues: {
      email: '',
    },
    validate: rst_pwd,
    onSubmit,
  })

  async function onSubmit(values: { email: string }) {
    try {
      const response = await fetch('/api/resetPwd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: values.email }),
      })
      if (!response.ok) throw new Error('Failed to send the link')
      setLinkSent(true)
    } catch (error) {
      console.error(error)
      toast.error('Une erreur est survenue, réessayez dans un instant')
    }
  }

  return (
    <div className="flex h-full items-center justify-center py-32 px-4">
      <div className="w-full p-6 bg-white rounded-lg shadow sm:max-w-md dark:bg-gray-800 sm:p-8 flex flex-col items-center space-y-4">
        <h2 className="text-xl font-bold text-gray-900 md:text-2xl dark:text-white">
          Mot de passe oublié
        </h2>

        {linkSent ? (
          <p className="text-center text-gray-700 dark:text-gray-200">
            Si l&apos;adresse saisie est connue dans notre base, vous avez reçu
            un mail avec un lien valable 30 minutes. Pensez à regarder dans vos
            courriers indésirables.
          </p>
        ) : (
          <form onSubmit={formik.handleSubmit} className="w-full space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                autoFocus
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.email}
                className={`w-full bg-white rounded border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-base outline-none text-gray-700 py-1 px-3 leading-8 ${
                  formik.errors.email && formik.touched.email
                    ? 'border-red-600'
                    : ''
                }`}
              />
              <span className="text-red-600 text-xs">
                {formik.touched.email && formik.errors.email}
              </span>
            </div>
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={formik.isSubmitting}
                className="px-4 py-2 text-white bg-blue-600 rounded-lg duration-150 hover:bg-blue-500 disabled:opacity-50"
              >
                Recevoir le lien
              </button>
            </div>
          </form>
        )}

        <Link
          href="/login"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <TiArrowBack className="mr-1" /> Retour à la connexion
        </Link>
      </div>
    </div>
  )
}
