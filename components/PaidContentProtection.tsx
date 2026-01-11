'use client'

import { useEffect, useRef } from 'react'

interface PaidContentProtectionProps {
  children: React.ReactNode
  isPaid: boolean
  isPurchased: boolean
  onProtectionViolation?: () => void
}

/**
 * Component that protects paid content from being inspected or accessed
 * without purchase. Uses multiple layers of protection.
 */
export default function PaidContentProtection({
  children,
  isPaid,
  isPurchased,
  onProtectionViolation,
}: PaidContentProtectionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isPaid || isPurchased) return

    // Protection: Monitor for DevTools opening
    const checkDevTools = () => {
      const widthThreshold = window.outerWidth - window.innerWidth > 160
      const heightThreshold = window.outerHeight - window.innerHeight > 160

      if (widthThreshold || heightThreshold) {
        // DevTools might be open
        if (onProtectionViolation) {
          onProtectionViolation()
        }
      }
    }

    // Protection: Prevent right-click context menu
    const handleContextMenu = (e: MouseEvent) => {
      if (containerRef.current?.contains(e.target as Node)) {
        e.preventDefault()
        return false
      }
    }

    // Protection: Prevent text selection
    const handleSelectStart = (e: Event) => {
      if (containerRef.current?.contains(e.target as Node)) {
        e.preventDefault()
        return false
      }
    }

    // Protection: Prevent drag
    const handleDragStart = (e: DragEvent) => {
      if (containerRef.current?.contains(e.target as Node)) {
        e.preventDefault()
        return false
      }
    }

    // Protection: Prevent copy (Ctrl+C, Cmd+C)
    const handleCopy = (e: ClipboardEvent) => {
      if (containerRef.current?.contains(e.target as Node)) {
        e.preventDefault()
        return false
      }
    }

    // Protection: Prevent print screen (F12, Ctrl+Shift+I, etc.)
    const handleKeyDown = (e: KeyboardEvent) => {
      // F12
      if (e.key === 'F12') {
        e.preventDefault()
        return false
      }
      // Ctrl+Shift+I (DevTools)
      if (e.ctrlKey && e.shiftKey && e.key === 'I') {
        e.preventDefault()
        return false
      }
      // Ctrl+Shift+J (Console)
      if (e.ctrlKey && e.shiftKey && e.key === 'J') {
        e.preventDefault()
        return false
      }
      // Ctrl+U (View Source)
      if (e.ctrlKey && e.key === 'u') {
        e.preventDefault()
        return false
      }
    }

    // Protection: Monitor overlay removal and restore it
    const checkOverlay = () => {
      if (overlayRef.current && containerRef.current) {
        const overlayStyles = window.getComputedStyle(overlayRef.current)
        const containerStyles = window.getComputedStyle(containerRef.current)
        
        // Check if overlay was removed or hidden
        if (
          overlayStyles.display === 'none' ||
          overlayStyles.visibility === 'hidden' ||
          parseFloat(overlayStyles.opacity) < 0.5 ||
          overlayStyles.zIndex === 'auto' ||
          parseInt(overlayStyles.zIndex) < 1000
        ) {
          // Overlay was tampered with, restore it immediately
          overlayRef.current.style.cssText = `
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            background-color: rgba(255, 255, 255, 0.95) !important;
            z-index: 99999 !important;
            pointer-events: auto !important;
            user-select: none !important;
            -webkit-user-select: none !important;
            -moz-user-select: none !important;
            -ms-user-select: none !important;
          `
        }

        // Check if blur was removed from content
        const contentElement = containerRef.current.querySelector('div:first-child')
        if (contentElement) {
          const contentStyles = window.getComputedStyle(contentElement)
          if (!contentStyles.filter.includes('blur')) {
            // Blur was removed, restore it
            contentElement.style.cssText = `
              filter: blur(12px) !important;
              -webkit-filter: blur(12px) !important;
              pointer-events: none !important;
              user-select: none !important;
            `
          }
        }
      }
    }

    // Add event listeners
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('selectstart', handleSelectStart)
    document.addEventListener('dragstart', handleDragStart)
    document.addEventListener('copy', handleCopy)
    document.addEventListener('keydown', handleKeyDown)

    // Monitor DevTools
    const devToolsInterval = setInterval(checkDevTools, 1000)
    const overlayInterval = setInterval(checkOverlay, 100) // Check every 100ms for faster response

    // Protection: Monitor DOM changes (MutationObserver)
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && overlayRef.current) {
          // If overlay attributes were changed, restore them
          if (mutation.target === overlayRef.current) {
            checkOverlay()
          }
        }
        if (mutation.type === 'childList') {
          // If overlay was removed from DOM, check and restore
          if (!overlayRef.current?.parentNode) {
            // Overlay was removed, but container should still exist
            if (containerRef.current && overlayRef.current) {
              containerRef.current.appendChild(overlayRef.current)
            }
          }
        }
      })
    })

    // Start observing
    if (containerRef.current) {
      observer.observe(containerRef.current, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ['style', 'class', 'id'],
      })
    }

    // Cleanup
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('selectstart', handleSelectStart)
      document.removeEventListener('dragstart', handleDragStart)
      document.removeEventListener('copy', handleCopy)
      document.removeEventListener('keydown', handleKeyDown)
      clearInterval(devToolsInterval)
      clearInterval(overlayInterval)
      observer.disconnect()
    }
  }, [isPaid, isPurchased, onProtectionViolation])

  if (!isPaid || isPurchased) {
    return <>{children}</>
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
        pointerEvents: 'auto',
      }}
    >
      {/* Blurred content */}
      <div
        style={{
          filter: 'blur(12px)',
          WebkitFilter: 'blur(12px)',
          pointerEvents: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
      >
        {children}
      </div>

      {/* Protection overlay - cannot be removed via inspect */}
      <div
        ref={overlayRef}
        className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-95 rounded-lg z-50"
        style={{
          position: 'absolute !important' as any,
          top: '0 !important' as any,
          left: '0 !important' as any,
          right: '0 !important' as any,
          bottom: '0 !important' as any,
          display: 'flex !important' as any,
          alignItems: 'center !important' as any,
          justifyContent: 'center !important' as any,
          backgroundColor: 'rgba(255, 255, 255, 0.95) !important' as any,
          zIndex: '99999 !important' as any,
          pointerEvents: 'auto !important' as any,
          userSelect: 'none !important' as any,
          WebkitUserSelect: 'none !important' as any,
          MozUserSelect: 'none !important' as any,
          msUserSelect: 'none !important' as any,
        }}
        onContextMenu={(e) => {
          e.preventDefault()
          e.stopPropagation()
          return false
        }}
        onDragStart={(e) => {
          e.preventDefault()
          e.stopPropagation()
          return false
        }}
        onSelectStart={(e) => {
          e.preventDefault()
          e.stopPropagation()
          return false
        }}
        data-protected="true"
        data-paid-content="true"
      >
        <div className="text-center p-6">
          <svg
            className="w-12 h-12 mx-auto mb-3 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            style={{ pointerEvents: 'none' }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <p className="text-gray-600 font-semibold text-lg">İçeriği görmek için ödeme yapın</p>
          <p className="text-gray-500 text-sm mt-2">Bu içerik korumalıdır</p>
        </div>
      </div>
    </div>
  )
}

