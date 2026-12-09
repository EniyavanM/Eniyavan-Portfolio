/**
 * Architecture diagrams as data. Coordinates are in the diagram's own viewBox units.
 * `state: 'planned' | 'experimental'` draws a dashed outline and adds the word to the label,
 * so diagrams never present unbuilt parts as built.
 *
 * TEST DATA: these diagrams describe the draft case studies; confirm them during review.
 */
/** `unverified`: configured or built, but working end to end is not yet confirmed. */
export type NodeState = 'built' | 'planned' | 'experimental' | 'unverified';

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  state?: NodeState;
  kind?: 'service' | 'actor' | 'store';
}

export interface DiagramGroup {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: 'boundary' | 'zone';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  /** async: queued message or event (dash-dot line). failure: error, retry or DLQ path (dotted line). */
  flow?: 'async' | 'failure';
  /** Manual orthogonal route; first/last points should sit on the node edges. */
  points?: [number, number][];
}

export interface DiagramSpec {
  id: string;
  title: string;
  description: string;
  width: number;
  height: number;
  groups: DiagramGroup[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export const diagrams: Record<string, DiagramSpec> = {
  'aws-infra': {
    id: 'aws-infra',
    title: 'Three-tier web application on AWS',
    description:
      'Users reach an Application Load Balancer in public subnets. It forwards traffic to an Auto Scaling group of EC2 instances running Nginx in private subnets, which talk to an Amazon RDS database in isolated subnets. CloudWatch alarms notify through SNS; uploads to S3 trigger a Lambda function.',
    width: 880,
    height: 520,
    groups: [
      {
        id: 'vpc',
        label: 'VPC · 2 Availability Zones',
        x: 150,
        y: 20,
        w: 560,
        h: 480,
        tone: 'boundary',
      },
      { id: 'pub', label: 'Public subnets', x: 168, y: 56, w: 150, h: 426 },
      { id: 'app', label: 'Private app subnets', x: 336, y: 56, w: 178, h: 426 },
      { id: 'data', label: 'Private data subnets', x: 532, y: 56, w: 160, h: 426 },
    ],
    nodes: [
      { id: 'users', label: 'Users', sub: 'HTTPS', x: 20, y: 230, w: 104, kind: 'actor' },
      { id: 'alb', label: 'Load balancer', sub: 'ALB', x: 183, y: 230, w: 120 },
      {
        id: 'asg',
        label: 'Auto Scaling group',
        sub: 'EC2 · Nginx',
        x: 351,
        y: 200,
        w: 148,
        h: 116,
      },
      { id: 'rds', label: 'Database', sub: 'Amazon RDS', x: 547, y: 230, w: 130, kind: 'store' },
      { id: 'cw', label: 'Monitoring', sub: 'CloudWatch alarms', x: 735, y: 90, w: 135 },
      { id: 'sns', label: 'Notifications', sub: 'SNS → email', x: 735, y: 200, w: 135 },
      {
        id: 's3',
        label: 'Object storage',
        sub: 'S3 bucket',
        x: 735,
        y: 330,
        w: 135,
        kind: 'store',
      },
      { id: 'lambda', label: 'Event handler', sub: 'Lambda', x: 735, y: 430, w: 135 },
    ],
    edges: [
      { from: 'users', to: 'alb' },
      { from: 'alb', to: 'asg' },
      { from: 'asg', to: 'rds', label: 'SQL' },
      {
        from: 'asg',
        to: 'cw',
        label: 'metrics',
        dashed: true,
        points: [
          [499, 215],
          [716, 215],
          [716, 118],
          [735, 118],
        ],
      },
      { from: 'cw', to: 'sns', label: 'alarm' },
      {
        from: 'asg',
        to: 's3',
        label: 'uploads',
        points: [
          [499, 300],
          [716, 300],
          [716, 358],
          [735, 358],
        ],
      },
      { from: 's3', to: 'lambda', label: 'event' },
    ],
  },

  crowdguard: {
    id: 'crowdguard',
    title: 'CrowdGuard AI processing pipeline',
    description:
      'Recorded video is sampled into frames. A YOLO model detects people, and per-zone counts estimate density. Sequence models for anomaly detection are experimental. The risk policy layer is planned and requires approved venue rules and independently validated severity models before any real use.',
    width: 880,
    height: 360,
    groups: [
      { id: 'ingest', label: 'Ingest', x: 20, y: 30, w: 200, h: 310 },
      { id: 'infer', label: 'Inference', x: 250, y: 30, w: 300, h: 310 },
      {
        id: 'decide',
        label: 'Decision layer · not validated',
        x: 580,
        y: 30,
        w: 280,
        h: 310,
        tone: 'boundary',
      },
    ],
    nodes: [
      {
        id: 'video',
        label: 'Video source',
        sub: 'recorded footage',
        x: 40,
        y: 76,
        w: 160,
        kind: 'actor',
      },
      { id: 'frames', label: 'Frame sampler', sub: 'OpenCV', x: 40, y: 230, w: 160 },
      { id: 'yolo', label: 'Person detection', sub: 'YOLO', x: 270, y: 76, w: 260 },
      {
        id: 'count',
        label: 'Counting and density',
        sub: 'per-zone counts',
        x: 270,
        y: 166,
        w: 260,
      },
      {
        id: 'seq',
        label: 'Anomaly research',
        sub: 'GRU / LSTM',
        x: 270,
        y: 256,
        w: 260,
        state: 'experimental',
      },
      {
        id: 'policy',
        label: 'Risk policy',
        sub: 'needs approved venue rules',
        x: 600,
        y: 76,
        w: 240,
        state: 'planned',
      },
      {
        id: 'view',
        label: 'Operator view',
        sub: 'counts + evidence frames',
        x: 600,
        y: 230,
        w: 240,
      },
    ],
    edges: [
      { from: 'video', to: 'frames' },
      {
        from: 'frames',
        to: 'yolo',
        points: [
          [200, 258],
          [235, 258],
          [235, 104],
          [270, 104],
        ],
      },
      { from: 'yolo', to: 'count' },
      { from: 'count', to: 'seq', dashed: true },
      {
        from: 'count',
        to: 'policy',
        dashed: true,
        points: [
          [530, 194],
          [565, 194],
          [565, 104],
          [600, 104],
        ],
      },
      {
        from: 'count',
        to: 'view',
        points: [
          [530, 210],
          [565, 210],
          [565, 258],
          [600, 258],
        ],
      },
    ],
  },

  daymark: {
    id: 'daymark',
    title: 'Daymark application architecture',
    description:
      'A React and TypeScript progressive web app is served as static files from Cloudflare Pages and caches itself with a service worker, keeping data in the browser. A Fastify authentication API with JWTs in HTTP-only cookies, Argon2id password hashing and PostgreSQL user workspaces is planned, not built.',
    width: 880,
    height: 380,
    groups: [
      { id: 'client', label: 'Browser · PWA', x: 20, y: 30, w: 300, h: 330 },
      {
        id: 'server',
        label: 'Backend · design stage',
        x: 580,
        y: 30,
        w: 280,
        h: 330,
        tone: 'boundary',
      },
    ],
    nodes: [
      {
        id: 'ui',
        label: 'React + TypeScript UI',
        sub: 'tasks · food · calendar',
        x: 40,
        y: 76,
        w: 260,
      },
      { id: 'sw', label: 'Service worker', sub: 'offline cache', x: 40, y: 176, w: 260 },
      { id: 'idb', label: 'Local data', sub: 'IndexedDB', x: 40, y: 276, w: 260, kind: 'store' },
      { id: 'pages', label: 'Static hosting', sub: 'Cloudflare Pages', x: 360, y: 186, w: 180 },
      {
        id: 'api',
        label: 'Auth API',
        sub: 'Fastify · Node.js',
        x: 600,
        y: 76,
        w: 240,
        state: 'planned',
      },
      {
        id: 'session',
        label: 'Sessions',
        sub: 'JWT in HTTP-only cookie',
        x: 600,
        y: 176,
        w: 240,
        state: 'planned',
      },
      {
        id: 'db',
        label: 'User workspaces',
        sub: 'PostgreSQL · Argon2id',
        x: 600,
        y: 276,
        w: 240,
        state: 'planned',
        kind: 'store',
      },
    ],
    edges: [
      {
        from: 'pages',
        to: 'ui',
        label: 'serves app',
        points: [
          [450, 186],
          [450, 120],
          [300, 120],
        ],
      },
      { from: 'ui', to: 'sw' },
      { from: 'sw', to: 'idb' },
      {
        from: 'ui',
        to: 'api',
        label: 'HTTPS',
        dashed: true,
        points: [
          [300, 92],
          [600, 92],
        ],
      },
      { from: 'api', to: 'session', dashed: true },
      { from: 'session', to: 'db', dashed: true },
    ],
  },

  // ── AWS Labs ──────────────────────────────────────────────────────────────
  'aws-lab-ec2-s3': {
    id: 'aws-lab-ec2-s3',
    title: 'Task 01 · EC2 web server with S3-hosted assets',
    description:
      'The browser fetches the HTML page from Nginx on an EC2 instance, then makes a separate, unauthenticated request straight to Amazon S3 for the CSS file. The instance IAM role grants the server read access to S3, but it does not authorise the browser request: only the bucket policy, Block Public Access settings and object permissions decide whether the browser gets the file.',
    width: 760,
    height: 290,
    groups: [
      { id: 'aws', label: 'AWS · one Region', x: 150, y: 20, w: 590, h: 255, tone: 'boundary' },
      { id: 'sg', label: 'Security group · 80, 22', x: 185, y: 48, w: 215, h: 102 },
    ],
    nodes: [
      { id: 'browser', label: 'Browser', sub: 'visitor', x: 10, y: 150, w: 110, kind: 'actor' },
      { id: 'ec2', label: 'EC2 · Nginx', sub: 'Linux · index.html', x: 210, y: 82, w: 170 },
      {
        id: 's3',
        label: 'S3 bucket',
        sub: 'CSS · static assets',
        x: 210,
        y: 192,
        w: 170,
        kind: 'store',
      },
      { id: 'role', label: 'IAM role', sub: 'identity-based · server only', x: 470, y: 82, w: 230 },
      {
        id: 'policy',
        label: 'Bucket policy',
        sub: 'resource-based · Block Public Access',
        x: 470,
        y: 192,
        w: 250,
      },
    ],
    edges: [
      {
        from: 'browser',
        to: 'ec2',
        label: 'HTML',
        points: [
          [65, 150],
          [65, 110],
          [210, 110],
        ],
      },
      {
        from: 'browser',
        to: 's3',
        label: 'CSS (direct)',
        points: [
          [65, 206],
          [65, 220],
          [210, 220],
        ],
      },
      { from: 'role', to: 'ec2', label: 'attached' },
      { from: 'policy', to: 's3', label: 'decides' },
    ],
  },

  'aws-lab-user-data': {
    id: 'aws-lab-user-data',
    title: 'Task 02 · Bootstrapping an EC2 instance with User Data',
    description:
      'At first boot, cloud-init runs the User Data bash script. The script installs Nginx and enables it with systemctl, requests an IMDSv2 session token, uses the token to read the instance ID from the metadata service, and writes it into index.html. cloud-init writes its output to /var/log/cloud-init-output.log, which is where failures show up.',
    width: 820,
    height: 270,
    groups: [{ id: 'ec2', label: 'EC2 instance', x: 170, y: 18, w: 635, h: 240, tone: 'boundary' }],
    nodes: [
      {
        id: 'launch',
        label: 'Instance launch',
        sub: 'User Data attached',
        x: 10,
        y: 100,
        w: 140,
        kind: 'actor',
      },
      { id: 'init', label: 'cloud-init', sub: 'runs bash script', x: 195, y: 100, w: 150 },
      { id: 'imds', label: 'IMDSv2', sub: 'token → instance-id', x: 405, y: 42, w: 170 },
      { id: 'nginx', label: 'Nginx', sub: 'systemctl enable --now', x: 405, y: 160, w: 170 },
      {
        id: 'html',
        label: 'index.html',
        sub: 'shows instance ID',
        x: 630,
        y: 100,
        w: 160,
        kind: 'store',
      },
      {
        id: 'log',
        label: 'Boot log',
        sub: 'cloud-init-output.log',
        x: 195,
        y: 190,
        w: 150,
        h: 52,
        kind: 'store',
      },
    ],
    edges: [
      { from: 'launch', to: 'init', label: 'boot' },
      { from: 'init', to: 'imds', label: 'token' },
      { from: 'init', to: 'nginx', label: 'install' },
      { from: 'imds', to: 'html', label: 'ID' },
      { from: 'nginx', to: 'html', label: 'serves' },
      { from: 'init', to: 'log' },
    ],
  },

  'aws-lab-elastic-web': {
    id: 'aws-lab-elastic-web',
    title: 'Task 03 · Load-balanced, auto-scaling web tier',
    description:
      'Clients send HTTP requests to an Application Load Balancer, which forwards them to healthy EC2 instances in an Auto Scaling group spread over two Availability Zones. Instances are created from a launch template whose User Data installs Nginx. CloudWatch watches CPU utilisation and an alarm triggers the scaling policy. Notification integrations through SNS, Lambda and S3 were explored and are marked unverified.',
    width: 880,
    height: 440,
    groups: [
      { id: 'vpc', label: 'VPC', x: 160, y: 20, w: 440, h: 320, tone: 'boundary' },
      { id: 'asg', label: 'Auto Scaling group', x: 375, y: 58, w: 205, h: 266 },
    ],
    nodes: [
      {
        id: 'client',
        label: 'Client',
        sub: 'browser · curl',
        x: 10,
        y: 170,
        w: 120,
        kind: 'actor',
      },
      { id: 'alb', label: 'Load balancer', sub: 'ALB · listener :80', x: 185, y: 170, w: 150 },
      { id: 'ec2a', label: 'EC2 · Nginx', sub: 'AZ a', x: 395, y: 95, w: 165 },
      { id: 'ec2b', label: 'EC2 · Nginx', sub: 'AZ b', x: 395, y: 225, w: 165 },
      { id: 'lt', label: 'Launch template', sub: 'AMI + User Data', x: 185, y: 365, w: 150 },
      { id: 'cw', label: 'CloudWatch alarm', sub: 'CPU utilisation', x: 650, y: 60, w: 200 },
      {
        id: 'policy',
        label: 'Scaling policy',
        sub: 'add / remove instances',
        x: 650,
        y: 170,
        w: 200,
      },
      {
        id: 'notify',
        label: 'SNS · Lambda · S3',
        sub: 'notifications',
        x: 650,
        y: 300,
        w: 200,
        state: 'unverified',
      },
    ],
    edges: [
      { from: 'client', to: 'alb', label: 'HTTP' },
      {
        from: 'alb',
        to: 'ec2a',
        points: [
          [335, 198],
          [360, 198],
          [360, 123],
          [395, 123],
        ],
      },
      {
        from: 'alb',
        to: 'ec2b',
        points: [
          [335, 198],
          [360, 198],
          [360, 253],
          [395, 253],
        ],
      },
      {
        from: 'lt',
        to: 'ec2b',
        label: 'launches',
        points: [
          [335, 393],
          [478, 393],
          [478, 281],
        ],
      },
      {
        from: 'ec2a',
        to: 'cw',
        label: 'metrics',
        flow: 'async',
        points: [
          [560, 123],
          [605, 123],
          [605, 88],
          [650, 88],
        ],
      },
      { from: 'cw', to: 'policy', label: 'alarm' },
      {
        from: 'policy',
        to: 'ec2b',
        label: 'scale',
        points: [
          [650, 198],
          [620, 198],
          [620, 253],
          [560, 253],
        ],
      },
      {
        from: 'cw',
        to: 'notify',
        label: 'notify',
        flow: 'async',
        points: [
          [850, 88],
          [866, 88],
          [866, 328],
          [850, 328],
        ],
      },
    ],
  },

  'aws-lab-three-tier': {
    id: 'aws-lab-three-tier',
    title: 'Task 04 · Three-tier VPC, as found in the audit',
    description:
      'Internet traffic enters through an internet gateway to a public Application Load Balancer spanning two Availability Zones. The load balancer forwards to application EC2 instances in a private subnet, which connect to an Amazon RDS database in a private subnet. The audit found the application tier in only one Availability Zone and RDS as Single-AZ, so the second application subnet and the RDS standby are drawn dashed as not yet built. No NAT gateway is used, to keep cost down.',
    width: 780,
    height: 470,
    groups: [
      { id: 'vpc', label: 'VPC', x: 140, y: 20, w: 625, h: 435, tone: 'boundary' },
      { id: 'aza', label: 'Availability Zone a', x: 160, y: 48, w: 290, h: 392 },
      { id: 'azb', label: 'Availability Zone b', x: 470, y: 48, w: 275, h: 392 },
    ],
    nodes: [
      { id: 'users', label: 'Internet', sub: 'users', x: 10, y: 85, w: 110, kind: 'actor' },
      {
        id: 'alb',
        label: 'Application Load Balancer',
        sub: 'public subnets · both AZs',
        x: 230,
        y: 85,
        w: 420,
      },
      { id: 'appa', label: 'App EC2 (ASG)', sub: 'private app subnet', x: 205, y: 215, w: 200 },
      {
        id: 'appb',
        label: 'App subnet AZ b',
        sub: 'missing',
        x: 507,
        y: 215,
        w: 200,
        state: 'planned',
      },
      {
        id: 'rds',
        label: 'RDS · Single-AZ',
        sub: 'private DB subnet',
        x: 205,
        y: 350,
        w: 200,
        kind: 'store',
      },
      {
        id: 'standby',
        label: 'RDS standby',
        sub: 'Multi-AZ off',
        x: 507,
        y: 350,
        w: 200,
        kind: 'store',
        state: 'planned',
      },
    ],
    edges: [
      { from: 'users', to: 'alb', label: 'IGW' },
      {
        from: 'alb',
        to: 'appa',
        label: 'from ALB SG',
        points: [
          [305, 141],
          [305, 215],
        ],
      },
      {
        from: 'alb',
        to: 'appb',
        dashed: true,
        points: [
          [607, 141],
          [607, 215],
        ],
      },
      {
        from: 'appa',
        to: 'rds',
        label: 'from app SG',
        points: [
          [305, 271],
          [305, 350],
        ],
      },
      { from: 'rds', to: 'standby', label: 'replica', dashed: true },
    ],
  },

  'aws-lab-image-pipeline': {
    id: 'aws-lab-image-pipeline',
    title: 'Task 05 · Event-driven image processing',
    description:
      'Uploading an image to the source S3 bucket emits an ObjectCreated event that invokes a Python Lambda function with Pillow supplied through a Lambda layer. The function reads the original, writes a 300 by 300 thumbnail to a separate processed bucket, stores metadata in DynamoDB and publishes an SNS email notification. Logs go to CloudWatch.',
    width: 860,
    height: 360,
    groups: [
      { id: 'aws', label: 'AWS · serverless', x: 140, y: 18, w: 705, h: 330, tone: 'boundary' },
    ],
    nodes: [
      { id: 'user', label: 'Upload', sub: 'image file', x: 10, y: 150, w: 110, kind: 'actor' },
      {
        id: 'src',
        label: 'Source bucket',
        sub: 'S3 · originals',
        x: 165,
        y: 150,
        w: 150,
        kind: 'store',
      },
      { id: 'fn', label: 'Lambda', sub: 'Python + Pillow layer', x: 375, y: 150, w: 170 },
      {
        id: 'dst',
        label: 'Processed bucket',
        sub: 'S3 · 300×300',
        x: 625,
        y: 45,
        w: 200,
        kind: 'store',
        state: 'unverified',
      },
      {
        id: 'ddb',
        label: 'DynamoDB',
        sub: 'image metadata',
        x: 625,
        y: 150,
        w: 200,
        kind: 'store',
        state: 'unverified',
      },
      { id: 'sns', label: 'SNS', sub: 'email', x: 625, y: 255, w: 200 },
      { id: 'logs', label: 'CloudWatch Logs', sub: 'errors · duration', x: 375, y: 270, w: 170 },
    ],
    edges: [
      { from: 'user', to: 'src', label: 'PUT' },
      { from: 'src', to: 'fn', label: 'event', flow: 'async' },
      {
        from: 'fn',
        to: 'dst',
        label: 'thumbnail',
        points: [
          [545, 178],
          [585, 178],
          [585, 73],
          [625, 73],
        ],
      },
      {
        from: 'fn',
        to: 'ddb',
        points: [
          [545, 178],
          [625, 178],
        ],
      },
      {
        from: 'fn',
        to: 'sns',
        label: 'publish',
        points: [
          [545, 178],
          [585, 178],
          [585, 283],
          [625, 283],
        ],
      },
      {
        from: 'fn',
        to: 'logs',
        label: 'logs',
        points: [
          [460, 206],
          [460, 270],
        ],
      },
    ],
  },

  'aws-lab-order-queue': {
    id: 'aws-lab-order-queue',
    title: 'Task 06 · Asynchronous order processing',
    description:
      'A client posts an order to an API Gateway HTTP API. The producer Lambda validates it: invalid requests are rejected immediately, valid ones are sent to an SQS standard queue and the client receives 202 Accepted. The consumer Lambda polls the queue through an event source mapping, writes the order to DynamoDB only if the order ID does not already exist, and publishes an SNS email. Messages that keep failing move to a dead-letter queue after the maximum receive count. CloudWatch collects logs and metrics. SNS delivery and the DLQ transfer are not yet verified.',
    width: 1040,
    height: 430,
    groups: [
      { id: 'aws', label: 'AWS · serverless', x: 160, y: 40, w: 860, h: 375, tone: 'boundary' },
    ],
    nodes: [
      { id: 'client', label: 'Client', sub: 'PowerShell', x: 10, y: 75, w: 110, kind: 'actor' },
      { id: 'api', label: 'API Gateway', sub: 'POST /orders', x: 180, y: 75, w: 150 },
      { id: 'producer', label: 'Producer Lambda', sub: 'validate · 202', x: 390, y: 75, w: 150 },
      {
        id: 'queue',
        label: 'SQS order queue',
        sub: 'standard',
        x: 600,
        y: 75,
        w: 150,
        kind: 'store',
      },
      { id: 'consumer', label: 'Consumer Lambda', sub: 'batch from SQS', x: 810, y: 75, w: 170 },
      { id: 'cw', label: 'CloudWatch', sub: 'logs · metrics', x: 390, y: 220, w: 150 },
      {
        id: 'dlq',
        label: 'Dead-letter queue',
        sub: 'redrive policy',
        x: 600,
        y: 220,
        w: 150,
        kind: 'store',
        state: 'unverified',
      },
      {
        id: 'ddb',
        label: 'DynamoDB',
        sub: 'PutItem if new',
        x: 810,
        y: 220,
        w: 170,
        kind: 'store',
      },
      { id: 'sns', label: 'SNS', sub: 'email', x: 810, y: 345, w: 170, h: 52, state: 'unverified' },
    ],
    edges: [
      { from: 'client', to: 'api', label: 'POST' },
      { from: 'api', to: 'producer', label: 'invoke' },
      { from: 'producer', to: 'queue', label: 'send', flow: 'async' },
      { from: 'queue', to: 'consumer', label: 'poll', flow: 'async' },
      {
        from: 'consumer',
        to: 'ddb',
        label: 'write',
        points: [
          [895, 131],
          [895, 220],
        ],
      },
      {
        from: 'consumer',
        to: 'sns',
        label: 'publish',
        flow: 'async',
        points: [
          [980, 103],
          [1003, 103],
          [1003, 371],
          [980, 371],
        ],
      },
      {
        from: 'queue',
        to: 'dlq',
        label: 'max receives',
        flow: 'failure',
        points: [
          [675, 131],
          [675, 220],
        ],
      },
      {
        from: 'producer',
        to: 'cw',
        label: 'logs',
        points: [
          [465, 131],
          [465, 220],
        ],
      },
      {
        from: 'producer',
        to: 'client',
        label: '400 invalid',
        flow: 'failure',
        points: [
          [465, 75],
          [465, 22],
          [65, 22],
          [65, 75],
        ],
      },
    ],
  },
};
