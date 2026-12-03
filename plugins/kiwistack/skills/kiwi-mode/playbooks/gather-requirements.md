# Gather requirements

Find out what a build needs before anyone designs it. Example: "gather requirements for HRSD onboarding, our policy is at https://...". Writes nothing on the instance.

1. Restate the request, the persona and the decision they make. Check: one sentence.
2. Call `sn_instance_info` for the release. Create the run folder and `goal.md` as in **kiwi-team** Setup 1. No update set is needed.
3. Spawn `kiwistack:kiwi-crawler` with a brief that follows kiwi-team's step 0, In and Out. Check: the brief has no host, scope, company or person in it.
4. Spawn **kiwi-recon** and **kiwi-domain** in parallel on the run folder. Check: every R number has a line in `recon.md` under `## Requirements`.
5. Adopt or drop each requirement in `decisions.md`, as in kiwi-team step 2. Check: no R number is undecided.
6. Reply with three lists, each line carrying its source URL and recon's result:
   - **Ships already:** met by what is on the instance.
   - **To build:** adopted, ranked by how much each changes the build.
   - **Yours to decide:** product calls, each with your recommended default.
   End with what the crawl could not find. Offer the build; don't start it.
