# Hotel Portfolio repository access and backups

Recommendations for protecting the Mobixa Portfolio code. They are advice to apply on GitHub and elsewhere. Nothing in this repository enforces them, and none of them gets in the way of normal development.

## 1. Who owns the repository

- Use the company-authorized GitHub organization for this private repository. Repository ownership and access should follow the company's internal ownership and access policies.
- If Raxwo (Pvt) Ltd is to own the code, move the repository into its organisation. If the developers are to own it, keep it under an account they control, and agree in writing who holds the admin role.
- Keep more than one admin, so one lost account does not lock everyone out.

## 2. Visibility

- Keep the repository **private** as authorized. A public repository lets anyone read and fork it.
- If it must stay public, anything in it can be copied. Keep unfinished work, client data and secrets out of it.
- In Settings, review who can fork (private repositories) and delete forks you do not recognise.

## 3. Access controls (least privilege)

- Add only the people who need access, as **Write**. Give **Admin** to as few as possible.
- Turn on **two-factor authentication** for everyone with access (an organisation can require it).
- Review collaborators, deploy keys and installed GitHub Apps every few months, and remove what is unused.
- When someone leaves the project, remove them the same day and rotate any secret they could see.
- Protect `main` (Settings > Branches or Rulesets): require a pull request, require the existing CI build check to pass, block force pushes and block branch deletion. A single approval is enough for a small team.
- Delete stale branches once they are merged, but keep the commit history. Do not squash away or rewrite history: the dated commits are your evidence of who wrote what and when.
- Keep GitHub's **secret scanning** and **push protection** on.

## 4. Secrets

- Never commit `backend/.env`. It is already ignored by `.gitignore`.
- Secrets that were pasted into chats or messages should be treated as exposed. Rotate them: the MongoDB Atlas password, the Cloudinary API secret, `AUTH_SECRET` and the admin password.
- Keep the real values in a password manager and in the hosting provider's private environment settings, not in the repository.

## 5. Backups

- **Code:** keep a second copy outside your own laptop. Either mirror the repository to a second private remote, or run `git bundle create mobixa-backup.bundle --all` regularly and store the file on encrypted storage. Do this at least after each milestone.
- **Releases:** tag finished milestones (`git tag v1.0 && git push --tags`) so each state can be restored exactly.
- **Database:** turn on MongoDB Atlas backups, or run `mongodump` on a schedule and store the output safely. The admin content (prices, plans, testimonials, uploaded item records) lives there, not in git.
- **Media:** images uploaded from the admin panel are stored in Cloudinary. Export or download them from time to time, because they are not in the repository either.
- **Test the restore** once: clone the backup into an empty folder, add a `.env`, run `npm install` and `npm run build`. A backup you have never restored is not yet a backup.

## 6. Keeping evidence of authorship

- Keep the full git history, with each person committing under their own name and email.
- Keep any signed agreements about ownership with the backups, not only on one person's computer.
- Preserve third-party license files and attribution notices when sharing or deploying the project. Share only what each person actually needs.
