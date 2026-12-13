// ═══ 80-apply.js · Slot registration: the Settings section and the launcher-name guard.
    /** Slot registration and dictionaries; no side effects outside `apply`. */
    function apply(ctx) {
      const t = ctx.locale.bind(NS)
      ctx.effect(() => ctx.locale.register(NS, dictionaries), 'account-avatar: dictionaries')
      // Before any paint: a signed-out launcher has to know what to call itself.
      signedOutLabel = resolveSignedOutLabel(t)
      ctx.effect(() => watchAccountName(), 'account-avatar: account name watcher')

      // React re-renders the seat with the shipped name; put the custom one back.
      ctx.effect(() => {
        let timer = 0
        const observer = new MutationObserver(() => {
          if (timer !== 0) return
          timer = window.setTimeout(() => {
            timer = 0
            // React may have replaced the seat node; the tag goes with it.
            markLauncherSeat()
            paintLauncherName()
          }, 200)
        })
        observer.observe(document.body, { childList: true, subtree: true, characterData: true })
        // Signing in or out swaps the whole button, which is a childList change;
        // reacting to it keeps 「未登录」 from waiting behind a name rewrite.
        const signedOutWatcher = new MutationObserver(() => {
          if (timer !== 0) return
          timer = window.setTimeout(() => {
            timer = 0
            markLauncherSeat()
            paintLauncherName()
          }, 120)
        })
        for (const trigger of document.querySelectorAll('[aria-haspopup="menu"]')) {
          signedOutWatcher.observe(trigger, { attributes: true, attributeFilter: ['data-signed-out'] })
        }
        return () => {
          observer.disconnect()
          signedOutWatcher.disconnect()
          if (timer !== 0) window.clearTimeout(timer)
        }
      }, 'account-avatar: launcher name guard')

      accountLabel = readCachedAccountLabel()
      pluginCtx = ctx
      // Seed from the cache so the seat label is right on a cold load.
      launcherName = readNameCache() !== '' ? readNameCache() : accountLabel
      // The launcher may already be mounted; the observer only fires on change.
      // A cold load renders the shell after this bundle applies, so poll briefly.
      // The name is painted right after the seat exists, because the fast path
      // looks the label up from that seat.
      retryLauncherSeat(() => { paintLauncherName() })

      ctx.effect(() => {
        const tag = document.createElement('style')
        tag.dataset.avatarStudio = ''
        document.head.appendChild(tag)
        paintTag = tag

        setAvatarPaint(readCache(), radiusCss(readRadiusCache() ?? radiusForShape(readShapeCache() ?? 'circle')))
        void readInitialState().then((remote) => {
          if (remote === undefined) return
          writeCache(remote.currentImage)
          writeShapeCache(remote.shape)
          setAvatarPaint(remote.currentImage, radiusCss(readRadiusCache() ?? radiusForShape(remote.shape)))
          if (remote.displayName !== '') setLauncherName(remote.displayName)
        })

        return () => {
          tag.remove()
          paintTag = null
        }
      }, 'account-avatar: launcher avatar paint')

      // Local fork: no separate Settings page. The editor is hosted inside the account page
      // ("账号与余额" / "Account & balance"), right under its balance card, by portaling into that
      // section's own DOM node. The shipped account page renders `section[aria-label]` with its nav
      // label, which is the only stable hook it exposes.
      function AccountAvatarHost() {
        const [host, setHost] = useState(null)
        useEffect(() => {
          let current = null
          // The settings page is localized, so a label regex alone would miss every language the
          // bundle ships. Prefer structural hooks (the account avatar element itself), then any
          // label that names the account/balance page, then the avatar class the host uses there.
          const ACCOUNT_LABEL = /account|balance|konto|guthaben|compte|solde|cuenta|saldo|conta|アカウント|残高|계정|账号|账户|余额/i
          const inDialog = (el) => !!el.closest('dialog,[role="dialog"]')
          const findSection = () => {
            const sections = [...document.querySelectorAll('section')].filter(inDialog)
            return sections.find((el) => el.querySelector('[data-avatar-status]'))
              || sections.find((el) => ACCOUNT_LABEL.test(el.getAttribute('aria-label') || ''))
              || sections.find((el) => el.querySelector('[class*="_avatar"]'))
              || null
          }
          const locate = () => {
            const section = findSection()
            if (!section) return
            let node = section.querySelector('[data-account-avatar-host]')
            if (!node) {
              node = document.createElement('div')
              node.dataset.accountAvatarHost = ''
              section.append(node)
            }
            if (node !== current) { current = node; setHost(node) }
          }
          locate()
          const timer = window.setInterval(locate, 700)
          return () => {
            window.clearInterval(timer)
            current?.remove()
          }
        }, [])
        if (host === null || createPortal === null) return null
        return createPortal(h(AvatarSection, { t }), host)
      }

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'account-avatar-host',
        order: 400,
      }, AccountAvatarHost))
    }
