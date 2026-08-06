import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-md',
}) {
  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95 translateY(10px)"
              enterTo="opacity-100 scale-100 translateY(0)"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100 translateY(0)"
              leaveTo="opacity-0 scale-95 translateY(10px)"
            >
              <Dialog.Panel
                className={`w-full ${maxWidth} transform overflow-hidden rounded-2xl bg-white dark:bg-dark-800 p-6 text-left align-middle shadow-2xl transition-all border border-gray-100 dark:border-dark-700`}
              >
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100 dark:border-dark-700">
                  <div>
                    {title && (
                      <Dialog.Title
                        as="h3"
                        className="text-lg font-bold text-dark-900 dark:text-dark-100"
                      >
                        {title}
                      </Dialog.Title>
                    )}
                    {subtitle && (
                      <p className="text-xs text-dark-400 mt-0.5">{subtitle}</p>
                    )}
                  </div>
                  <button
                    onClick={onClose}
                    className="rounded-lg p-1.5 text-dark-400 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div>{children}</div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
