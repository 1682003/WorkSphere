# Assessment 10 — Git and Engineering Collaboration

## Objective
Establish a repeatable Git collaboration workflow for WorkSphere.

## Branch strategy
- `master`: main integration branch.
- `feature/*`: new functionality and assessment work.
- `fix/*`: bug fixes.
- `docs/*`: documentation-only changes.

Do not commit assessment changes directly to master. Use feature branches and pull requests.

## Meaningful commits
Use descriptive commit messages:
- `feat: add project filtering`
- `fix: validate project creation input`
- `docs: document Docker setup`
- `test: cover invalid analytics requests`

Keep commits focused on one logical change.

## Pull request workflow
1. Create a feature branch.
2. Make and test changes.
3. Commit and push the branch.
4. Open a pull request against master.
5. Complete the review checklist.
6. Resolve requested changes.
7. Merge after checks pass.

## Issue tracking
Use GitHub Issues to report bugs and propose features. Use the supplied bug report and feature request templates. Link issues to pull requests.

## Code ownership
`.github/CODEOWNERS` assigns repository review ownership to `@1682003`. Update this file if additional maintainers join.

## Branch protection
Configure GitHub repository rules for `master`:
- Require pull requests before merging.
- Require at least one approval when another reviewer is available.
- Require status checks to pass.
- Require conversation resolution.
- Block force pushes and branch deletion.

For a solo repository, GitHub may not allow your own approval to satisfy required reviews. Keep the PR and CI checks as evidence; use a second account/reviewer if required by the assessment.

## Conflict resolution
When Git reports a merge conflict:
1. Inspect conflicted files using `git status`.
2. Edit the files and choose the correct combined content.
3. Remove conflict markers.
4. Test the resolved code.
5. Stage and commit the resolution.

## Automated CI
GitHub Actions runs backend, frontend and analytics tests/builds on pull requests and pushes to master.

## Local validation

Backend:
    cd backend
    npm ci
    npm test
    npm run build

Frontend:
    cd frontend
    npm ci
    npm test
    npm run build

Analytics:
    cd analytics-service
    python -m pip install -r requirements.txt
    python -m pytest -q

## Security
Never commit `.env`, `.env.docker`, API keys, passwords, tokens, or private credentials.
