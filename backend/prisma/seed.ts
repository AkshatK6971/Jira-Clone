import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";
import { PrismaClient } from "./generated/client";
import { GlobalRole, IssueType, NotificationType, Priority, ProjectRole, AuditEventType } from "./generated/client";

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Clean db in correct order
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.column.deleteMany();
  await prisma.board.deleteMany();
  await prisma.projectUser.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password@123", 10);
  /* ======================================================
     USERS
  ====================================================== */

  const globalAdmin = await prisma.user.create({
    data: {
      email: 'admin@system.com',
      name: 'Global_Admin',
      hash: passwordHash,
      globalRole: GlobalRole.GLOBAL_ADMIN,
    },
  });

  const projectAdmin = await prisma.user.create({
    data: {
      email: 'projectadmin@test.com',
      name: 'Project_Admin',
      hash: passwordHash,
    },
  });

  const projectMember = await prisma.user.create({
    data: {
      email: 'member@test.com',
      name: 'Project_Member',
      hash: passwordHash,
    },
  });

  const projectViewer = await prisma.user.create({
    data: {
      email: 'viewer@test.com',
      name: 'Project_Viewer',
      hash: passwordHash,
    },
  });

  /* ======================================================
     PROJECTS
  ====================================================== */

  const project1 = await prisma.project.create({
    data: {
      name: 'Project Alpha',
      description: 'First project',
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Project Beta',
      description: 'Second project',
    },
  });

  /* ======================================================
     PROJECT USERS (ROLES)
  ====================================================== */

  const projectUsers = [
    { projectId: project1.id },
    { projectId: project2.id },
  ];

  for (const p of projectUsers) {
    await prisma.projectUser.createMany({
      data: [
        {
          projectId: p.projectId,
          userId: projectAdmin.id,
          role: ProjectRole.PROJECT_ADMIN,
        },
        {
          projectId: p.projectId,
          userId: projectMember.id,
          role: ProjectRole.PROJECT_MEMBER,
        },
        {
          projectId: p.projectId,
          userId: projectViewer.id,
          role: ProjectRole.PROJECT_VIEWER,
        },
      ],
    });
  }

  /* ======================================================
     BOARDS
  ====================================================== */

  const board1 = await prisma.board.create({
    data: {
      name: 'Development Board',
      projectId: project1.id,
    },
  });

  /* ======================================================
     COLUMNS
  ====================================================== */

  const todo = await prisma.column.create({
    data: {
      name: 'To Do',
      boardId: board1.id,
      wipLimit: 5,
      position: 1,
    },
  });

  const inProgress = await prisma.column.create({
    data: {
      name: 'In Progress',
      boardId: board1.id,
      wipLimit: 3,
      position: 2,
    },
  });

  const done = await prisma.column.create({
    data: {
      name: 'Done',
      boardId: board1.id,
      wipLimit: 10,
      position: 3,
    },
  });

  /* ======================================================
     STORY
  ====================================================== */

  const story = await prisma.issue.create({
    data: {
      title: 'User Authentication Feature',
      description: 'Implement login and registration',
      type: IssueType.STORY,
      priority: Priority.HIGH,
      boardId: board1.id,
      createdById: projectAdmin.id,
    },
  });

  /* ======================================================
     TASKS & BUG
  ====================================================== */

  const task1 = await prisma.issue.create({
    data: {
      title: 'Implement Login API',
      description: 'Create REST endpoints for user login',
      type: IssueType.TASK,
      priority: Priority.CRITICAL,
      boardId: board1.id,
      columnId: todo.id,
      parentId: story.id,
      createdById: projectAdmin.id,
      assignedToId: projectMember.id,
    },
  });

  const task2 = await prisma.issue.create({
    data: {
      title: 'Implement Registration API',
      description: 'Create REST endpoints for user registration',
      type: IssueType.TASK,
      priority: Priority.HIGH,
      boardId: board1.id,
      columnId: inProgress.id,
      parentId: story.id,
      createdById: projectAdmin.id,
      assignedToId: projectMember.id,
    },
  });

  const bug1 = await prisma.issue.create({
    data: {
      title: 'Fix JWT Expiry Bug',
      description: 'Tokens are expiring too early',
      type: IssueType.BUG,
      priority: Priority.MEDIUM,
      boardId: board1.id,
      columnId: done.id,
      createdById: projectAdmin.id,
      assignedToId: projectMember.id,
    },
  });

  /* ======================================================
     COMMENTS (with mentions)
  ====================================================== */

  const comment1 = await prisma.comment.create({
    data: {
      content: 'Please review this @Project Viewer',
      issueId: task1.id,
      createdById: projectMember.id,
    },
  });

  const comment2 = await prisma.comment.create({
    data: {
      content: 'Looks good. Moving to done.',
      issueId: task1.id,
      createdById: projectAdmin.id,
    },
  });

  /* ======================================================
     NOTIFICATIONS
  ====================================================== */

  await prisma.notification.createMany({
    data: [
      {
        userId: projectMember.id,
        type: NotificationType.ISSUE_ASSIGNED,
        issueId: task1.id,
      },
      {
        userId: projectMember.id,
        type: NotificationType.ISSUE_STATUS_CHANGED,
        issueId: task2.id,
      },
      {
        userId: projectMember.id,
        type: NotificationType.COMMENT_ADDED,
        issueId: task1.id,
      },
      {
        userId: projectViewer.id,
        type: NotificationType.COMMENT_MENTION,
        issueId: task1.id,
      },
      {
        userId: projectViewer.id,
        type: NotificationType.PROJECT_INVITE,
      },
    ],
  });

  /* ======================================================
     AUDIT LOGS
  ====================================================== */

  await prisma.auditLog.createMany({
    data: [
      {
        issueId: task1.id,
        eventType: AuditEventType.STATUS_CHANGED,
        oldValue: todo.id,
        newValue: inProgress.id,
        changedById: projectAdmin.id,
      },
      {
        issueId: task1.id,
        eventType: AuditEventType.ASSIGNEE_CHANGED,
        oldValue: null,
        newValue: projectMember.id,
        changedById: projectAdmin.id,
      },
      {
        issueId: task1.id,
        eventType: AuditEventType.COMMENT_CREATED,
        changedById: projectMember.id,
      },
      {
        issueId: task1.id,
        eventType: AuditEventType.COMMENT_UPDATED,
        oldValue: 'Old comment text',
        newValue: 'Updated comment text',
        changedById: projectMember.id,
      },
      {
        issueId: task1.id,
        eventType: AuditEventType.COMMENT_DELETED,
        oldValue: 'Deleted comment content',
        changedById: projectAdmin.id,
      },
    ],
  });

  console.log('✅ Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });