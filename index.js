class Game extends Phaser.Scene {
    constructor() {
        super('game')
    }

    // Initialization code here
    ending() {
        this.done = true;
        this.portal = this.add.sprite(this.player.body.x + 1000, 600 - this.ground.height - 80).setScale(2);
        this.portal.play('portal', true);
        this.cameras.main.setBounds(this.portal.x - 700, this.portal.y - 500, 800, 600);
        this.enemies.clear(true, true);
        this.player.setDepth(10);
        this.portal.on('animationcomplete', (anim, frame) => {
            if (anim.key == "portalCollapse") {
                this.portal.destroy();
                this.forgood = true;
            }
        });

    }

    init() {
        
    }

    // Preload assets here
    preload() {
        this.load.setBaseURL('assets/level1');
        this.load.image('ground', 'ground.png');
        this.load.spritesheet('player', 'player.png', {frameWidth: 64, frameHeight: 64});
        this.load.spritesheet('enemy', 'enemy.png', {frameWidth: 100, frameHeight: 100});
        this.load.spritesheet('portal', 'portal.png', {frameWidth: 48, frameHeight: 48});
        this.load.spritesheet('portalCollapse', 'portalCollapse.png', {frameWidth: 48, frameHeight: 48});
        this.load.spritesheet('enemyAttack', 'enemyAttack.png', {frameWidth: 100, frameHeight: 100});
    }

    // Create game objects and set up the scene here
    create() {
        this.frame = 0;
        this.delay = 200;
        this.cycles = 0;
        this.rawMeters = 0;
        this.anims.create({
            key: "run",
            frames: this.anims.generateFrameNumbers('player', {start: 0, end: 7}),
            frameRate: 10,
            repeat: -1
        });
        this.anims.create({
            key: "jump",
            frames: this.anims.generateFrameNumbers('player', {start:11, end:21}),
            frameRate: 10
        });
        this.anims.create({
            key: "death",
            frames: this.anims.generateFrameNumbers('player', {start:22, end:28}),
            frameRate: 10
        });
        this.anims.create({
            key: "enemy-move",
            frames: this.anims.generateFrameNumbers('enemy', {start: 0, end: 7}),
            frameRate: 10,
            repeat: -1
        });
        this.anims.create({
            key: "enemyAttack",
            frames: this.anims.generateFrameNumbers('enemyAttack', {start:0, end:5}),
            frameRate: 10
        });
        this.anims.create({
            key: "portal",
            frames: this.anims.generateFrameNumbers('portal', {start:0, end:3}),
            frameRate: 10,
            repeat: -1
        });
        this.anims.create({
            key: "portalCollapse",
            frames: this.anims.generateFrameNumbers('portalCollapse', {start:0, end:6}),
            frameRate: 10,
        });

        this.ground = this.physics.add.sprite(0, 0, 'ground').setScale(2).refreshBody();
        this.ground.setPosition(500, 600 - this.ground.height);
        this.ground.body.setAllowGravity(false);
        this.ground.setImmovable(true);

        this.player = this.physics.add.sprite(0, 400, 'player').setScale(2).refreshBody();
        this.player.body.setSize(24, 27)
        this.physics.add.collider(this.player, this.ground);

        this.player.setVelocityX(200);
        this.player.play('run', true);

        this.spacebar = this.input.keyboard.addKey("space");

        this.killer = this.physics.add.existing(this.add.rectangle(0, 0, 10, 400, "#000000"))
        this.killer.body.setAllowGravity(false);
        this.enemies = this.physics.add.group();

        this.progress = this.add.text(0, 0, "0m");

        this.physics.add.collider(this.killer, this.enemies, (k, e) => {
            e.destroy();
        });
        this.physics.add.collider(this.enemies, this.ground);

        this.player.on('animationcomplete', (anim, frame) => {
            if (anim.key == "death") {
                this.done = true;
                setTimeout(() => location.reload(), 3000);
            }
        });

        this.physics.add.overlap(this.player, this.enemies, async (p, e) => {
            this.player.body.setVelocity(0, 0);
            this.enemies.children.forEach((child) => {
                child.body.setVelocity(0, 0);
            });
            p.play('death', true);
            e.play('enemyAttack', true);
        });
    }

    // Update game logic each frame here
    update() {
        if (!this.done) {
            this.frame = this.frame + 1;
            this.rawMeters++;
            if (this.frame >= this.delay + 1) {this.frame = 0;this.cycles += 1;}
            this.cameras.main.scrollX = this.player.x - 200;

            //Regenerate Ground
            if (this.ground.x + this.ground.width <= this.player.x + 300 + this.cameras.main.width) {
                this.ground.setPosition(this.player.x + 300, this.ground.y).refreshBody();
            }

            if (this.spacebar.isDown && this.player.body.y + this.player.body.height + 5 > this.ground.body.y) {
                this.player.play('jump', true);
                this.player.body.setVelocityY(-300);
            }
            if (!this.player.anims.isPlaying && this.player.body.y + this.player.body.height + 5 > this.ground.body.y) {
                this.player.play('run', true);
            }

            this.killer.setPosition(this.player.body.x - 200, 300);

            if (this.enemies.getChildren().length < 4 && this.frame == this.delay) {
                let newEnemy = this.physics.add.sprite(this.player.body.x + 1000, 400, 'enemy').setScale(3).refreshBody();
                newEnemy.setVelocityX(-150);
                newEnemy.play('enemy-move', true);
                newEnemy.setSize(15, 18)
                this.enemies.add(newEnemy);
            }
            if ((this.cycles % 10) === 0) {
                this.cycles += 1;
                this.delay -= 10;
            }
            if (this.delay <= 0) {
                this.ending(this);
            }
            this.progress.setPosition(this.player.body.x + 10, this.player.body.y - 20);
            this.progress.setText(Math.round(this.rawMeters / 50).toString() + "m")
        } else if(!this.forgood) {
            if (this.player.x >= this.portal.x) {
                this.player.destroy();
                this.portal.play('portalCollapse', true);
            }

        }
    }
}

const config = {
    type: Phaser.AUTO, // Rendering context (default: Phaser.AUTO)
    width: 800, // Width of the game canvas (default: 800)
    height: 600, // Height of the game canvas (default: 600)
    backgroundColor: '#00b3ff', // Background color (default: '#000000')

    parent: 'game', // HTML element where the game will be placed (default: '')

    scene: [Game], // An array of scenes to load (default: [])

    physics: {
        default: 'arcade', // Physics system to use (default: 'arcade')
        arcade: {
            gravity: { x: 0, y: 500 }, // Global gravity in Arcade Physics (default: { x: 0, y: 0 })
            debug: false, // Set to true for debugging collision boxes (default: false)
        },
    },

    input: {
        keyboard: true, // Enable keyboard input (default: true)
        mouse: true, // Enable mouse input (default: true)
        touch: true, // Enable touch input (default: true)
        gamepad: false, // Enable gamepad input (default: false)
    },

    render: {
        pixelArt: false, // Render pixel art crisply (default: false)
        antialias: true, // Apply antialiasing (default: true)
    },

    plugins: {
        global: [], // Global plugins (default: [])
        scene: [], // Scene-specific plugins (default: [])
    },

    scale: {
        mode: Phaser.Scale.NONE, // Scale mode (default: Phaser.Scale.NONE)
        width: 800, // Width of the game (default: 800)
        height: 600, // Height of the game (default: 600)
        autoCenter: Phaser.Scale.CENTER_BOTH, // Center the game canvas (default: Phaser.Scale.CENTER_BOTH)
    },

    dom: {
        createContainer: true, // Automatically create a DOM container (default: true)
    },

    autoFocus: true, // Automatically focus the game canvas (default: true)

    fps: {
        min: 10, // Minimum FPS (default: 10)
        target: 60, // Target FPS (default: 60)
        forceSetTimeOut: false, // Force using setTimeout for the render loop (default: false)
    }
}

var game = new Phaser.Game(config);