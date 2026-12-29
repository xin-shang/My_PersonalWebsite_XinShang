---
title: Git Notes (1) -- Introduction to Git（案例）
date: 2020-11-27 06:11:00
categories: tools
tags: Version Control Git, Code Management
---

# Git Notes (1) -- Introduction to Git（案例）

## Preface

Git is a commonly used version control system. Anyone who has worked on a team project is likely familiar with it.

I studied Git recently. This is the first Git note.

## What is Git?

Git is an open-source distributed version control system. It was first created to better manage the **Linux kernel**.

Git later matured enough to be used as a standalone version control tool.

SVN is another version control system similar to Git.

## Git and SVN

Git is not only a version control system. It can also work as a content management system and a work management system.

If you already use SVN, you need to adjust some of your assumptions to fit the concepts Git provides.

Differences between Git and SVN:

- **1. Git is distributed, SVN is not**:

  This is the core difference between Git and non-distributed systems such as SVN and CVS.

- **2. Git stores content as metadata, while SVN stores files:**

  Resource control systems hide file metadata in folders such as `.svn` or `.cvs`.

- **3. Git branches and SVN branches are different:**

  A branch in SVN is not special. It is simply another directory in the repository.

- **4. Git has no global version number, while SVN does:**

  This is currently the largest feature Git lacks compared with SVN.

- **5. Git content integrity is stronger than SVN:**

  Git stores content with the SHA-1 hash algorithm. This helps keep content intact and reduces repository damage from disk or network failures.

## Download Git

[Git download page](https://git-scm.com/downloads)

## Git repository directories

Repository directories:

- hooks: folder for hooks
- logs: folder for logs
- refs: pointer files (SHA-1 identifiers) for each branch
- objects: Git objects
- config: configuration files
- HEAD: pointer to the current branch, usually a file under refs

## Common Git commands

- Create a new folder and open it

- Create a new Git repository

  ```bash
  git init
  ```

- Clone a project from a remote server if teammates already built the framework

  ```bash
  git clone <server address>
  ```

- After that you can write code. When a stage of work is done, continue to the next step.

- Stage code changes

  ```bash
  git add .
  ```

- Commit code to the local repository

  ```bash
  git commit -m "commit message"
  ```

- Push code to the remote repository

  If you cloned the code, edited it, and want to upload:

  ```bash
  git push origin <branch name>
  ```

  If you wrote the code yourself and are uploading for the first time:

  ```bash
  git remote add origin <server address>
  ```

- Branches

  ```bash
  // create a branch, two methods
  git branch <new branch name>
  git checkout -b <new branch name>

  // list branches
  git branch

  // switch branch
  git checkout <branch name>

  // delete a branch
  git branch -d <branch name>

  // push a branch to remote
  git push origin <branch name>
  ```

- Pull and merge

  ```bash
  // pull a remote branch
  git pull origin <branch name>

  // merge a branch into the current branch
  git merge <branch name>

  // add after merging, before upload
  git add .

  // preview differences before merging
  git diff <source branch> <target branch>
  ```

- Replace local changes

  ```bash
  // restore a file after a mistaken edit
  git checkout <file name>

  // discard all local changes and commits
  git fetch origin
  git reset --hard origin/master
  ```

- Other

  ```bash
  // built-in graphical Git
  gitk

  // colored Git output
  git config color.ui true

  // show commit history
  git log
  git log --oneline

  // interactive staging
  git add -i
  ```

## References

[Wikipedia](https://zh.wikipedia.org/wiki/Git)

[Runoob Git tutorial](https://www.runoob.com/git/git-tutorial.html)

[Git complete command manual](http://git-scm.com/docs)
